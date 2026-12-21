<template>
  <section class="chat-history">
    <div
      ref="scroll-container"
      class="chat-history__scroll wt-scrollbar"
      @scroll="handleScroll"
      @wheel.passive="releaseUnreadHold"
      @touchmove.passive="releaseUnreadHold"
      @pointerdown="releaseUnreadHold"
      @keydown="releaseUnreadHold"
    >
      <div
        ref="scroll-content"
        class="chat-history__content"
      >
        <!-- the observer draws its own loader while loading -->
        <div
          v-if="props.hasMore"
          class="chat-history__sentinel"
        >
          <wt-intersection-observer
            :can-load-more="props.hasMore && !isLoadingMore"
            :loading="isLoadingMore"
            @next="handleLoadMore"
          />
        </div>

        <div
          v-for="item of items"
          :key="item.key"
          class="chat-history__item"
          :class="{ 'chat-history__entry': item.kind === 'message' || item.kind === 'system' }"
        >
          <chat-date-divider
            v-if="item.kind === 'divider'"
            :date="item.date"
          />
          <chat-unread-divider
            v-else-if="item.kind === 'unread'"
            class="chat-history__unread"
            @seen="emit('unread-seen')"
          />
          <chat-system-notice
            v-else-if="item.kind === 'system'"
            :message="item.message"
            :thread="props.thread"
            :resolve-avatar-url="props.resolveAvatarUrl"
          />
          <chat-message
            v-else
            :message="item.message"
            :thread="props.thread"
            :self-member-id="props.selfMemberId"
            :read-states="readStates"
            :mode="props.mode"
            :on-retry="props.onRetry"
            :resolve-avatar-url="props.resolveAvatarUrl"
          />
        </div>

        <div
          v-if="props.mode === ChatThreadMode.Awaiting"
          class="chat-history__awaiting typo-caption"
        >
          {{ t('history.waitingForOperator') }}
        </div>

        <!-- after the newest message and scrolled with it; not an entry, so
             neither the scroll anchor nor the seen tracking counts it -->
        <div
          v-if="slots['history-end']"
          class="chat-history__end"
        >
          <slot name="history-end" />
        </div>
      </div>
    </div>

    <scroll-to-bottom-btn
      v-if="showScrollToBottomBtn"
      :unread-count="isActive ? props.unreadCount : undefined"
      @scroll="handleScrollToBottomClick"
    />

    <!-- mounted only while open: the gallery carries a hidden confirm popup and
         is an async component, neither belongs on every chat page -->
    <wt-galleria
      v-if="isGalleryOpen"
      v-model:visible="isGalleryOpen"
      v-model:active-index="galleryIndex"
      :value="galleryItems"
      delete-disabled
      @download="downloadGalleryImage"
    />
  </section>
</template>

<script setup lang="ts">
import { toReadStates } from '@webitel/chat-web-sdk';
import { WtGalleria, WtIntersectionObserver } from '@webitel/ui-sdk/components';
import {
	computed,
	onUnmounted,
	provide,
	ref,
	useTemplateRef,
	watch,
} from 'vue';

import { useChatScroll } from '../../../shared/composables/useChatScroll';
import { useObserveHeightUntilStable } from '../../../shared/composables/useObserveHeightUntilStable';
import { isSafeAttachmentUrl } from '../../../shared/scripts/isSafeAttachmentUrl';
import { useChatsV2I18n } from '../../locale/useChatsV2I18n';
import { collectGalleryImages } from '../../scripts/attachments';
import { isSelfMessage } from '../../scripts/isSelfMessage';
import { toHistoryItems } from '../../scripts/toHistoryItems';
import {
	type ChatHistoryProps,
	ChatThreadMode,
	// the bubble component below takes the name
	type ChatMessage as HistoryMessage,
} from '../../types';
import ChatDateDivider from './components/chat-date-divider.vue';
import ChatMessage from './components/chat-message.vue';
import ChatSystemNotice from './components/chat-system-notice.vue';
import ChatUnreadDivider from './components/chat-unread-divider.vue';
import ScrollToBottomBtn from './components/scroll-to-bottom-btn.vue';
import { ChatGalleryKey } from './gallery';

/** how long after (re)opening a thread late layout shifts still pin the bottom (or the divider) */
const SETTLE_TIMEOUT_MS = 2000;
/** a thread opened at the New messages divider shows it this far down the viewport (D3) */
const UNREAD_OPEN_OFFSET = 0.25;
/**
 * Tolerance of `bottom-change`: the stick-to-bottom one, so at the bottom
 * means new messages stick and count as seen; any wider would leave a band
 * where they do neither and still raise no divider.
 */
const BOTTOM_TOLERANCE_PX = 2;

const props = withDefaults(defineProps<ChatHistoryProps>(), {
	mode: ChatThreadMode.Active,
	hasMore: false,
});

const emit = defineEmits<{
	seen: [
		message: HistoryMessage,
	];
	/** the "New messages" divider has been fully in view for 1.5 s; once per `unreadFromId` */
	'unread-seen': [];
	/**
	 * The view reached or left the bottom: on (re)opening where the opening
	 * pins it (the bottom, or the New messages divider), then every change.
	 */
	'bottom-change': [
		atBottom: boolean,
	];
}>();

const slots = defineSlots<{
	'history-end'?: () => unknown;
}>();

const { t } = useChatsV2I18n();

const scrollContainer = useTemplateRef<HTMLElement>('scroll-container');
const scrollContent = useTemplateRef<HTMLElement>('scroll-content');

const isActive = computed(() => props.mode === ChatThreadMode.Active);

const items = computed(() =>
	toHistoryItems(props.messages, {
		unreadFromId: isActive.value ? props.unreadFromId : undefined,
	}),
);

// a timeline keeps them live; without one, the thread's as fetched
const readStates = computed(
	() => props.readStates ?? toReadStates(props.thread),
);

const isLoadingMore = ref(false);

let lastSeenId: string | null = null;

function handleSeen() {
	// held at the divider, the bottom is not in view: nothing below it is read
	if (isHoldingUnread) return;
	const newest = props.messages.at(-1);
	if (!newest || newest.id === lastSeenId) return;
	lastSeenId = newest.id;
	emit('seen', newest);
}

const {
	showScrollToBottomBtn,
	scrollToBottom,
	loadNextMessages,
	handleChatScroll,
} = useChatScroll<HistoryMessage>({
	chatContainer: scrollContainer,
	chatContent: scrollContent,
	messages: computed(() => props.messages),
	isSelf: (message) => isSelfMessage(message, props.thread, props.selfMemberId),
	// a divider must not anchor: a same-day older page keeps its element in place
	itemClass: 'chat-history__entry',
	chatId: computed(() => props.thread.id),
	isChatClosed: computed(() => false),
	isLoading: isLoadingMore,
	onBeforeStart: ({ scrollToBottom }) => {
		startOpening();
		// decided before going down: the bottom marks everything seen
		holdUnreadIfAbove();
		if (!isHoldingUnread) scrollToBottom();
		reportBottom();
		startObserve();
	},
	shouldStickToBottom: () => !isHoldingUnread,
	onSeen: handleSeen,
});

// Opening (D3): for SETTLE_TIMEOUT_MS after a thread (re)opens, layout shifts
// re-pin the view: to the bottom, or to the New messages divider once it
// turns out to be above the viewport at the bottom. It arrives with the
// messages or a little later; a viewer who takes over meanwhile keeps their place.
let isOpening = false;
let openingTimer: ReturnType<typeof setTimeout> | null = null;
let isHoldingUnread = false;
let hasViewerTakenOver = false;
let reportedAtBottom: boolean | null = null;

function settleView() {
	if (!isOpening || hasViewerTakenOver) return;
	if (isHoldingUnread) scrollToUnread();
	else scrollToBottom('instant');
}

const { startObserve } = useObserveHeightUntilStable(
	scrollContainer,
	settleView,
	SETTLE_TIMEOUT_MS,
);

// content grows with the viewport fixed: images above the divider push it down
const { startObserve: startObserveContent, stopObserve: stopObserveContent } =
	useObserveHeightUntilStable(
		scrollContent,
		() => isHoldingUnread && scrollToUnread(),
		SETTLE_TIMEOUT_MS,
	);

function stopOpening() {
	if (openingTimer) clearTimeout(openingTimer);
	openingTimer = null;
	isOpening = false;
	isHoldingUnread = false;
	stopObserveContent();
}

function startOpening() {
	stopOpening();
	isOpening = true;
	hasViewerTakenOver = false;
	reportedAtBottom = null;
	openingTimer = setTimeout(() => {
		stopOpening();
		reportBottom();
	}, SETTLE_TIMEOUT_MS);
}

/** the divider's offset from the top of the scrolled content, if it is drawn */
function unreadDividerTop(): number | null {
	const container = scrollContainer.value;
	const divider = container?.querySelector('.chat-history__unread');
	if (!container || !divider) return null;
	return (
		divider.getBoundingClientRect().top -
		container.getBoundingClientRect().top +
		container.scrollTop
	);
}

function scrollToUnread() {
	const container = scrollContainer.value;
	const dividerTop = unreadDividerTop();
	if (!container || dividerTop === null) return;
	container.scrollTo({
		top: dividerTop - container.clientHeight * UNREAD_OPEN_OFFSET,
		behavior: 'instant',
	});
}

function holdUnreadIfAbove() {
	const container = scrollContainer.value;
	if (!isOpening || isHoldingUnread || hasViewerTakenOver || !container) return;
	const dividerTop = unreadDividerTop();
	// none, or in view at the bottom: the bottom it stays
	if (
		dividerTop === null ||
		dividerTop >= container.scrollHeight - container.clientHeight
	)
		return;
	isHoldingUnread = true;
	scrollToUnread();
	startObserveContent();
	reportBottom();
}

/**
 * The viewer took over the view — scrolled, clicked or typed in the history,
 * used the scroll button, sent a message: the opening holds nothing for them.
 */
function releaseUnreadHold() {
	hasViewerTakenOver = true;
	isHoldingUnread = false;
	stopObserveContent();
}

function handleScrollToBottomClick() {
	releaseUnreadHold();
	scrollToBottom('smooth');
}

function isAtBottom(container: HTMLElement) {
	return (
		container.scrollHeight - container.scrollTop - container.clientHeight <=
		BOTTOM_TOLERANCE_PX
	);
}

/** while the opening pins the view, where it is pinned; then where it is */
function viewAtBottom(): boolean | null {
	if (isOpening && !hasViewerTakenOver) return !isHoldingUnread;
	const container = scrollContainer.value;
	// hidden (no layout) says nothing about the bottom
	if (!container || container.clientHeight === 0) return null;
	return isAtBottom(container);
}

function reportBottom() {
	const atBottom = viewAtBottom();
	if (atBottom === null || atBottom === reportedAtBottom) return;
	reportedAtBottom = atBottom;
	emit('bottom-change', atBottom);
}

function handleScroll() {
	handleChatScroll();
	reportBottom();
}

watch(items, holdUnreadIfAbove, {
	flush: 'post',
});

// the operator's own message goes to the bottom; the divider must not pull it back
watch(
	() => props.messages.at(-1),
	(newest) => {
		if (
			newest &&
			isOpening &&
			isSelfMessage(newest, props.thread, props.selfMemberId)
		)
			releaseUnreadHold();
	},
);

onUnmounted(stopOpening);

function handleLoadMore() {
	const onLoadMore = props.onLoadMore;
	if (!onLoadMore || isLoadingMore.value) return;

	loadNextMessages(props.hasMore, async () => {
		isLoadingMore.value = true;
		try {
			await onLoadMore();
		} catch {
			// the app owns error reporting; the sentinel retries on next sight
		} finally {
			isLoadingMore.value = false;
		}
	});
}

const galleryImages = computed(() => collectGalleryImages(props.messages));

const galleryItems = computed(() =>
	galleryImages.value.map(({ src }) => ({
		src,
		thumbnailSrc: src,
		title: '',
	})),
);

const isGalleryOpen = ref(false);
const galleryIndex = ref(0);

provide(ChatGalleryKey, {
	open: (imageKey) => {
		const index = galleryImages.value.findIndex(
			(image) => image.key === imageKey,
		);
		if (index < 0) return;
		galleryIndex.value = index;
		isGalleryOpen.value = true;
	},
});

function downloadGalleryImage(index: number) {
	const image = galleryImages.value[index];
	// collectGalleryImages already filters; re-checked on purpose
	if (image && isSafeAttachmentUrl(image.src)) {
		window.open(image.src, '_blank', 'noopener,noreferrer');
	}
}

watch(
	() => props.thread.id,
	() => {
		lastSeenId = null;
		isGalleryOpen.value = false;
	},
);
</script>

<style scoped>
.chat-history {
  position: relative;
  display: flex;
  min-height: 0;
  overflow: hidden;
  background: var(--wt-ws-chat-window-colors-root-background);
}

.chat-history__scroll {
  box-sizing: border-box;
  width: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-gutter: stable;
}

.chat-history__content {
  display: flex;
  flex-direction: column;
  gap: var(--wt-ws-chat-window-sizes-root-gap);
  padding: var(--wt-ws-chat-window-sizes-root-padding-y) var(--wt-ws-chat-window-sizes-root-padding-x);
  /* the scrollbar sits a root gap away from the messages, as in DES-730 */
  padding-right: calc(var(--wt-ws-chat-window-sizes-root-padding-x) + var(--wt-ws-chat-window-sizes-root-gap));
}

.chat-history__sentinel {
  /* reserve the loader's height so its appearance does not shift the rows (WTEL-5366) */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  min-height: calc(var(--spacing-lg) * 2 + var(--icon-md-size));
}

.chat-history__end {
  display: flex;
  justify-content: center;
}

.chat-history__awaiting {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  color: var(--text-disabled-color);
  font-style: italic;
}

.chat-history__awaiting::before,
.chat-history__awaiting::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--p-divider-border-color);
}
</style>
