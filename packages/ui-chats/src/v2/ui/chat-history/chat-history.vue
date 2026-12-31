<template>
  <section class="chat-history">
    <div
      ref="scroll-container"
      class="chat-history__scroll"
      @scroll="handleChatScroll"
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
          :class="{ 'chat-history__entry': item.kind !== 'divider' }"
        >
          <chat-date-divider
            v-if="item.kind === 'divider'"
            :date="item.date"
            :time-zone="props.timeZone"
          />
          <chat-system-notice
            v-else-if="item.kind === 'system'"
            :message="item.message"
            :thread="props.thread"
            :resolve-avatar-url="props.resolveAvatarUrl"
            :time-zone="props.timeZone"
          />
          <chat-message
            v-else
            :message="item.message"
            :thread="props.thread"
            :self-member-id="props.selfMemberId"
            :perspective="props.perspective"
            :read-states="readStates"
            :mode="props.mode"
            :on-retry="props.onRetry"
            :resolve-avatar-url="props.resolveAvatarUrl"
            :time-zone="props.timeZone"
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
      :new-message-count="newUnseenMessagesCount"
      @scroll="scrollToBottom('smooth')"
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
import WtIntersectionObserver from '@webitel/ui-sdk/components/wt-intersection-observer/wt-intersection-observer.vue';
import { computed, provide, ref, useTemplateRef, watch } from 'vue';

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
import { WtGalleria } from '../lazyComponents';
import ChatDateDivider from './components/chat-date-divider.vue';
import ChatMessage from './components/chat-message.vue';
import ChatSystemNotice from './components/chat-system-notice.vue';
import ScrollToBottomBtn from './components/scroll-to-bottom-btn.vue';
import { ChatGalleryKey } from './gallery';

/** how long after (re)opening a thread late layout shifts still pin the bottom */
const SETTLE_TIMEOUT_MS = 2000;

const props = withDefaults(defineProps<ChatHistoryProps>(), {
	mode: ChatThreadMode.Active,
	hasMore: false,
});

const emit = defineEmits<{
	seen: [
		message: HistoryMessage,
	];
}>();

const slots = defineSlots<{
	'history-end'?: () => unknown;
}>();

const { t } = useChatsV2I18n();

const scrollContainer = useTemplateRef<HTMLElement>('scroll-container');
const scrollContent = useTemplateRef<HTMLElement>('scroll-content');

const items = computed(() =>
	toHistoryItems(props.messages, {
		timeZone: props.timeZone,
	}),
);

// a timeline keeps them live; without one, the thread's as fetched
const readStates = computed(
	() => props.readStates ?? toReadStates(props.thread),
);

const isLoadingMore = ref(false);

let lastSeenId: string | null = null;

function handleSeen() {
	const newest = props.messages.at(-1);
	if (!newest || newest.id === lastSeenId) return;
	lastSeenId = newest.id;
	emit('seen', newest);
}

const {
	showScrollToBottomBtn,
	newUnseenMessagesCount,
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
		scrollToBottom();
		startObserve();
	},
	onSeen: handleSeen,
});

const { startObserve } = useObserveHeightUntilStable(
	scrollContainer,
	() => scrollToBottom('instant'),
	SETTLE_TIMEOUT_MS,
);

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
  /* [Claude] the whole scrollbar gutter: the bar and its inset on both sides; the scroll-to-bottom button keeps clear of it */
  --chat-history-scrollbar-gutter: calc(
    var(--wt-ui-chats-scrollbar-size) + 2 * var(--wt-ui-chats-scrollbar-inset-x)
  );
  /* [Claude] the radius counts from the inset's outer edge: without it a rounded bar loses its corners to the inset */
  --chat-history-scrollbar-radius: calc(
    var(--wt-ui-chats-scrollbar-border-radius) + var(--wt-ui-chats-scrollbar-inset-x)
  );

  position: relative;
  display: flex;
  min-height: 0;
  overflow: hidden;
  background: var(--wt-ui-chats-history-background);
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
  gap: var(--wt-ui-chats-history-gap);
  padding: var(--wt-ui-chats-history-padding-y) var(--wt-ui-chats-history-padding-x);
  /* the scrollbar sits a root gap away from the messages, as in DES-730 */
  padding-right: var(
    --wt-ui-chats-history-padding-right,
    calc(var(--wt-ui-chats-history-padding-x) + var(--wt-ui-chats-history-gap))
  );
}

/* [Claude] The history's own scrollbar, from --wt-ui-chats-scrollbar-*: by default ui-sdk's (wt-scrollbar). An inset is a transparent border around the bar and its track, so the gutter is wider than the painted bar and the bar keeps its distance from the edges. */
.chat-history__scroll::-webkit-scrollbar {
  width: var(--chat-history-scrollbar-gutter);
}

.chat-history__scroll::-webkit-scrollbar-track {
  margin-block: var(--wt-ui-chats-scrollbar-inset-y);
  border: var(--wt-ui-chats-scrollbar-inset-x) solid transparent;
  border-radius: var(--chat-history-scrollbar-radius);
  background-color: var(--wt-ui-chats-scrollbar-track-color);
  background-clip: padding-box;
}

.chat-history__scroll::-webkit-scrollbar-thumb {
  border: var(--wt-ui-chats-scrollbar-inset-x) solid transparent;
  border-radius: var(--chat-history-scrollbar-radius);
  background-color: var(--wt-ui-chats-scrollbar-thumb-color);
  background-clip: padding-box;
}

.chat-history__scroll::-webkit-scrollbar-thumb:hover {
  background-color: var(--wt-ui-chats-scrollbar-thumb-hover-color);
}

/* [Claude] Firefox has no ::-webkit-scrollbar: a thin bar in the same colors, without the inset. Only there: Chrome ignores the ::-webkit-scrollbar rules above once scrollbar-color is set. */
@supports not selector(::-webkit-scrollbar) {
  .chat-history__scroll {
    scrollbar-width: thin;
    scrollbar-color: var(--wt-ui-chats-scrollbar-thumb-color) var(--wt-ui-chats-scrollbar-track-color);
  }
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
