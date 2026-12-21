import { useResizeObserver, useScroll } from '@vueuse/core';
import {
	type ComputedRef,
	computed,
	nextTick,
	onUnmounted,
	type Ref,
	ref,
	watch,
} from 'vue';

import { useScrollToBottomBtn } from './useScrollToBottomBtn';

export interface UseChatScrollOptions<TItem = unknown> {
	chatContainer: Ref<HTMLElement | null>;
	chatContent: Ref<HTMLElement | null>;
	messages: Ref<readonly TItem[]> | ComputedRef<readonly TItem[]>;
	/**
	 * Whether a history item was sent by the viewer. The viewer's own new
	 * message always scrolls the history to the bottom.
	 * Defaults to v1's `item.member.self`.
	 */
	isSelf?: (item: TItem) => boolean;
	/**
	 * Class carried by every history row. The topmost row anchors the scroll
	 * position while older items are prepended.
	 */
	itemClass?: string;
	chatId: ComputedRef<string>;
	isChatClosed: ComputedRef<boolean>;
	isLoading?: Ref<boolean> | ComputedRef<boolean>;
	onBeforeStart?: (options: {
		scrollToBottom: (behavior?: ScrollBehavior) => void;
	}) => void;
	/**
	 * Asked before content growth re-pins the history to the bottom; false
	 * keeps the position (v2 opening at the New messages divider). Default: always.
	 */
	shouldStickToBottom?: () => boolean;
	/**
	 * @author ye-pohranichna
	 * Fired when the viewer is at the bottom and has therefore seen the
	 * latest messages
	 */
	onSeen?: () => void;
}

interface ScrollPosition {
	top: number;
	atBottom: boolean;
}

const isSelfByMember = (item: unknown): boolean =>
	!!(
		item as
			| {
					member?: {
						self?: boolean;
					};
			  }
			| undefined
	)?.member?.self;

export const useChatScroll = <TItem = unknown>({
	chatContainer,
	chatContent,
	messages,
	isSelf = isSelfByMember,
	itemClass = 'chat-message',
	chatId,
	isChatClosed,
	isLoading,
	onBeforeStart = (options) => {
		options.scrollToBottom();
	},
	shouldStickToBottom = () => true,
	onSeen,
}: UseChatScrollOptions<TItem>) => {
	const { arrivedState } = useScroll(chatContainer, {
		onScroll: () => rememberScrollPosition(),
	});

	const {
		showScrollToBottomBtn,
		handleChatScroll,
		resetScrollToBottomBtn,
		updateScrollToBottomBtnVisibility,
		updateThreshold,
	} = useScrollToBottomBtn(chatContainer, arrivedState);

	let isLoadingNextMessages = false;
	let lastVisibleMessageEl: HTMLElement | null = null;
	let prevScrollHeight = 0;
	let prevScrollTop = 0;
	let resizeObserver: ResizeObserver | null = null;
	let isViewportTransition = false;
	let viewportTransitionTimer: ReturnType<typeof setTimeout> | null = null;
	let fullscreenElement = document.fullscreenElement;
	let lastScrollPosition: ScrollPosition | null = null;
	let scrollPositionBeforeFullscreen: ScrollPosition | null = null;
	/**
	 * @author PolinaSukhorukova-webitel
	 *
	 * 2 tolerates subpixel scrollTop/clientHeight rounding that can leave
	 * their sum a fraction short of scrollHeight at the very bottom.
	 */
	const bottomThreshold = 2;

	const newUnseenMessagesCount = ref(0);

	const isLastMessageMy = computed(() => {
		const lastMessage = messages.value?.at(-1);
		return lastMessage !== undefined && isSelf(lastMessage);
	});

	const isViewingBottom = (el: HTMLElement) =>
		el.clientHeight > 0 &&
		el.scrollHeight - (el.scrollTop + el.clientHeight) <= bottomThreshold;

	const readScrollPosition = (el: HTMLElement): ScrollPosition => ({
		top: el.scrollTop,
		atBottom: isViewingBottom(el),
	});

	const rememberScrollPosition = () => {
		const el = chatContainer.value;
		// [Claude] while fullscreen toggles, scroll events come from the browser clamping scrollTop, not from the viewer
		if (
			!el ||
			isViewportTransition ||
			document.fullscreenElement !== fullscreenElement
		)
			return;
		lastScrollPosition = readScrollPosition(el);
	};

	const markSeenIfAtBottom = () => {
		const el = chatContainer.value;
		if (el && isViewingBottom(el)) onSeen?.();
	};

	const handleBtnAfterNewMessage = () => {
		if (isLastMessageMy.value) {
			scrollToBottom('instant');
		} else if (!arrivedState.bottom) {
			newUnseenMessagesCount.value += 1;
		}
	};

	const scrollToBottom = (behavior: ScrollBehavior = 'instant') => {
		chatContainer.value?.scrollTo({
			top: chatContainer.value?.scrollHeight,
			behavior,
		});

		newUnseenMessagesCount.value = 0;

		resetScrollToBottomBtn();
		markSeenIfAtBottom();
	};

	const handleChatScrollWithSeen = () => {
		handleChatScroll();
		markSeenIfAtBottom();
	};

	const getTopMessageEl = () => {
		// help to fix chat viewing position when new messages was loaded
		if (!chatContainer.value?.children) return;
		lastVisibleMessageEl =
			(chatContainer.value?.getElementsByClassName(
				itemClass,
			)[0] as HTMLElement) ?? null;
	};

	const loadNextMessages = (
		canLoadMore: boolean,
		onLoadNextMessages: () => void,
	) => {
		if (isLoadingNextMessages || isLoading?.value || !canLoadMore) return;

		isLoadingNextMessages = true;
		getTopMessageEl();

		onLoadNextMessages();
	};

	const startStickToBottomObserving = () => {
		if (!chatContent.value) return;

		prevScrollHeight = chatContainer.value?.scrollHeight ?? 0;
		prevScrollTop = chatContainer.value?.scrollTop ?? 0;

		resizeObserver = new ResizeObserver(() => {
			const el = chatContainer.value;
			if (!el) return;

			const newScrollHeight = el.scrollHeight;

			if (isViewportTransition) {
				restoreScrollPositionAfterFullscreen();
				prevScrollHeight = newScrollHeight;
				prevScrollTop = el.scrollTop;
				updateScrollToBottomBtnVisibility(el);
				return;
			}

			const heightDelta = newScrollHeight - prevScrollHeight;
			const scrollTopDelta = el.scrollTop - prevScrollTop;
			/**
			 * @author PolinaSukhorukova-webitel
			 *
			 * Prepend after pagination shifts scrollTop by the height it adds on top; bottom
			 * growth leaves scrollTop still. Matching deltas = prepend - skip scroll.
			 */
			const isPrepend =
				Math.abs(scrollTopDelta - heightDelta) <= bottomThreshold;
			const wasNearBottom =
				!isPrepend &&
				el.scrollTop + el.clientHeight >= prevScrollHeight - bottomThreshold;
			const contentGrown = newScrollHeight > prevScrollHeight;

			/**
			 * @author PolinaSukhorukova-webitel
			 *
			 * arrivedState.bottom lags after programmatic scrollTo,
			 * so the distance is also checked manually.
			 */
			const shouldScrollToBottom =
				contentGrown &&
				(arrivedState.bottom || wasNearBottom) &&
				shouldStickToBottom();

			if (shouldScrollToBottom) {
				scrollToBottom('instant');
			}

			prevScrollHeight = newScrollHeight;
			prevScrollTop = el.scrollTop;
			updateScrollToBottomBtnVisibility(el);
		});

		resizeObserver.observe(chatContent.value);
	};

	const stopStickToBottomObserving = () => {
		resizeObserver?.disconnect();
		resizeObserver = null;
	};

	useResizeObserver(
		[
			chatContainer,
			chatContent,
		],
		() => {
			const el = chatContainer.value;
			if (!el) return;

			if (isViewportTransition) restoreScrollPositionAfterFullscreen();
			updateThreshold(el.clientHeight);
			updateScrollToBottomBtnVisibility(el);
		},
	);

	const resetScrollState = () => {
		stopStickToBottomObserving();
		// a page still loading for the previous chat must not restore its
		// anchor into this one
		isLoadingNextMessages = false;
		lastVisibleMessageEl = null;
		lastScrollPosition = null;
		scrollPositionBeforeFullscreen = null;
		prevScrollHeight = 0;
		newUnseenMessagesCount.value = 0;
		resetScrollToBottomBtn();
	};

	/**
	 * [Claude] The browser window resizes when fullscreen toggles, so the browser clamps
	 * scrollTop and does not reliably give it back on exit.
	 * Bring back the position the viewer had before entering fullscreen.
	 */
	const restoreScrollPositionAfterFullscreen = () => {
		const el = chatContainer.value;
		const position = scrollPositionBeforeFullscreen;
		if (!el || !position || document.fullscreenElement) return;

		if (position.atBottom) scrollToBottom('instant');
		else el.scrollTop = position.top;
	};

	const onFullscreenChange = () => {
		const el = chatContainer.value;
		if (el && document.fullscreenElement && !fullscreenElement) {
			scrollPositionBeforeFullscreen =
				lastScrollPosition ?? readScrollPosition(el);
		}
		fullscreenElement = document.fullscreenElement;
		isViewportTransition = true;

		if (viewportTransitionTimer) clearTimeout(viewportTransitionTimer);

		viewportTransitionTimer = setTimeout(() => {
			isViewportTransition = false;
			viewportTransitionTimer = null;
			restoreScrollPositionAfterFullscreen();
			if (!document.fullscreenElement) scrollPositionBeforeFullscreen = null;
		}, 1000);
	};

	/**
	 * @author PolinaSukhorukova-webitel
	 *
	 * WTEL-9968 (https://webitel.atlassian.net/browse/WTEL-9968)
	 * to avoid extra bottom scroll when chat is in fullscreen
	 */

	document.addEventListener('fullscreenchange', onFullscreenChange);

	watch(
		() => messages.value?.length,
		(newValue, oldValue) => {
			const newMessageReceived = newValue - oldValue === 1; // when chat have just 1 new message @author ye.pohranichna
			if (newMessageReceived) handleBtnAfterNewMessage();
		},
		{
			flush: 'post',
		},
	);

	watch(
		() => isLoading?.value,
		async (loading) => {
			// restore scroll position after older messages are prepended:
			// scroll to the previously top message so the view doesn't jump
			if (loading || !isLoadingNextMessages) return;

			await nextTick();

			chatContainer.value?.scrollTo({
				top: lastVisibleMessageEl?.offsetTop,
				behavior: 'auto',
			});

			isLoadingNextMessages = false;
		},
	);

	watch(
		() => chatId.value,
		async () => {
			resetScrollState();

			if (isChatClosed.value) return;

			await nextTick();

			onBeforeStart?.({
				scrollToBottom,
			});

			startStickToBottomObserving();
		},
		{
			immediate: true,
		},
	);

	watch(
		() => arrivedState.bottom,
		(bottom) => {
			if (bottom) {
				newUnseenMessagesCount.value = 0;
				markSeenIfAtBottom();
			}
		},
	);

	onUnmounted(() => {
		stopStickToBottomObserving();
		document.removeEventListener('fullscreenchange', onFullscreenChange);
		if (viewportTransitionTimer) clearTimeout(viewportTransitionTimer);
	});

	return {
		showScrollToBottomBtn,
		newUnseenMessagesCount,
		scrollToBottom,
		markSeenIfAtBottom,
		loadNextMessages,
		handleChatScroll: handleChatScrollWithSeen,
	};
};
