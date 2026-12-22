import { flushPromises } from '@vue/test-utils';
import { WtIcon } from '@webitel/ui-sdk/components';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

import {
	bot,
	client,
	colleague,
	message,
	operator,
	thread,
} from '../../../scripts/__tests__/fixtures';
import { ChatThreadMode } from '../../../types';
import { deferred, mountWithChats } from '../../__tests__/mountWithChats';
import { mockScrollMetrics } from '../../__tests__/scrollMetrics';
import ChatHistory from '../chat-history.vue';

vi.mock('@webitel/ui-sdk/components', async (importOriginal) => ({
	...(await importOriginal<typeof import('@webitel/ui-sdk/components')>()),
	WtChatEmoji: {
		name: 'WtChatEmoji',
		emits: [
			'insert-emoji',
		],
		template:
			'<button class="emoji-stub" @click="$emit(\'insert-emoji\', \'🙂\')" />',
	},
	WtGalleria: {
		name: 'WtGalleria',
		props: [
			'visible',
			'activeIndex',
			'value',
		],
		template: '<div class="galleria-stub" />',
	},
	WtVidstackPlayer: {
		name: 'WtVidstackPlayer',
		template: '<div class="player-stub" />',
	},
	WtPlayer: {
		name: 'WtPlayer',
		template: '<div class="player-stub" />',
	},
}));

/**
 * [Claude] In vitest ui-chats code gets the root vue, but @vueuse/core comes
 * from the package's node_modules with a vue of its own, so its watchers never
 * see the divider's template ref and no observer starts. Stand-in: the same
 * call, observing from mount to stop or unmount.
 */
vi.mock('@vueuse/core', async (importOriginal) => {
	const { onBeforeUnmount, onMounted, shallowRef, toValue } = await import(
		'vue'
	);
	return {
		...(await importOriginal<typeof import('@vueuse/core')>()),
		useIntersectionObserver: (
			target: Parameters<typeof toValue<HTMLElement | null>>[0],
			callback: IntersectionObserverCallback,
			options: IntersectionObserverInit,
		) => {
			const isActive = shallowRef(true);
			let observer: IntersectionObserver | null = null;
			const stop = () => {
				observer?.disconnect();
				isActive.value = false;
			};
			onMounted(() => {
				const element = toValue(target);
				if (!element) return;
				observer = new IntersectionObserver(callback, options);
				observer.observe(element);
			});
			onBeforeUnmount(stop);
			return {
				isActive,
				stop,
			};
		},
	};
});

const setup = (props = {}) =>
	mountWithChats(ChatHistory, {
		props: {
			thread: thread(),
			messages: [],
			selfMemberId: operator.id,
			...props,
		},
	});

describe('ChatHistory', () => {
	it('renders dividers, messages and system notices', () => {
		const wrapper = setup({
			messages: [
				message({
					sender: client,
				}),
				message({
					sender: operator,
					system: {
						type: 'transferred',
					},
				}),
			],
		});
		expect(wrapper.findAll('.chat-date-divider')).toHaveLength(1);
		expect(wrapper.findAll('.chat-message')).toHaveLength(1);
		expect(wrapper.findAll('.chat-system-notice')).toHaveLength(1);
	});

	it('puts contact-centre messages on the outgoing side', () => {
		const wrapper = setup({
			messages: [
				message({
					sender: client,
				}),
				message({
					sender: operator,
				}),
			],
		});
		const rows = wrapper.findAll('.chat-message');
		expect(rows[0].classes()).not.toContain('chat-message--outgoing');
		expect(rows[1].classes()).toContain('chat-message--outgoing');
	});

	it('puts only the operator on the outgoing side between colleagues', () => {
		const wrapper = setup({
			thread: thread({
				members: [
					operator,
					colleague,
					bot,
				],
			}),
			messages: [
				message({
					sender: colleague,
				}),
				message({
					sender: bot,
				}),
				message({
					sender: operator,
				}),
			],
		});
		const rows = wrapper.findAll('.chat-message');
		expect(rows[0].classes()).not.toContain('chat-message--outgoing');
		expect(rows[1].classes()).not.toContain('chat-message--outgoing');
		expect(rows[2].classes()).toContain('chat-message--outgoing');
	});

	it('shows ticks only on the operator’s own messages', () => {
		const wrapper = setup({
			messages: [
				message({
					sender: client,
					seq: 2,
				}),
				message({
					sender: operator,
					seq: 3,
				}),
			],
			readStates: {
				[client.id]: {
					deliveredUpToSeq: 3,
				},
			},
		});
		const rows = wrapper.findAll('.chat-message');
		expect(rows[0].find('.message-status').exists()).toBe(false);
		expect(rows[1].find('.message-status').exists()).toBe(true);
	});

	// AC_30.08.04: sending = clock, sent = nothing, delivered = one tick, read = two
	it.each([
		[
			'sending',
			{
				status: 'sending' as const,
			},
			{},
			'clock',
		],
		[
			'sent',
			{},
			{},
			null,
		],
		[
			'delivered',
			{},
			{
				deliveredUpToSeq: 3,
			},
			'chat-message-status-sent',
		],
		[
			'read',
			{},
			{
				readUpToSeq: 3,
			},
			'chat-message-status-read',
		],
	])('shows the %s status as its icon', (_status, overrides, clientReadState, icon) => {
		const wrapper = setup({
			messages: [
				message({
					sender: operator,
					seq: 3,
					...overrides,
				}),
			],
			readStates: {
				[client.id]: clientReadState,
			},
		});
		const status = wrapper
			.findAllComponents(WtIcon)
			.find((wtIcon) => wtIcon.classes('message-status'));
		expect(status?.props('icon') ?? null).toBe(icon);
		// the time shows with every status but failed
		expect(wrapper.find('.chat-message__meta').text()).toMatch(/\d{1,2}:\d{2}/);
	});

	it('reads the ticks from the read states it is given', () => {
		const wrapper = setup({
			messages: [
				message({
					sender: operator,
					seq: 3,
				}),
			],
			readStates: {
				[client.id]: {
					readUpToSeq: 3,
				},
			},
		});
		expect(wrapper.find('.message-status--read').exists()).toBe(true);
	});

	it('labels an edited message, but not a deleted one', () => {
		const wrapper = setup({
			messages: [
				message({
					editedAt: Date.UTC(2026, 8, 15, 12),
				}),
				message({
					editedAt: Date.UTC(2026, 8, 15, 12),
					deleted: true,
				}),
				message(),
			],
		});
		const rows = wrapper.findAll('.chat-message');
		expect(rows[0].find('.chat-message__edited').text()).toBe('edited');
		expect(rows[1].find('.chat-message__edited').exists()).toBe(false);
		expect(rows[2].find('.chat-message__edited').exists()).toBe(false);
	});

	// [Claude] v-tooltip renders its bubble into document.body, in a setTimeout
	const hover = async (
		activator: ReturnType<ReturnType<typeof setup>['find']>,
	) => {
		await activator.trigger('mouseenter');
		await new Promise((resolve) => setTimeout(resolve));
	};

	const tooltipText = () =>
		document.body.querySelector('.p-tooltip-text')?.textContent ?? null;

	afterEach(() => {
		document.body.innerHTML = '';
	});

	describe('avatar tooltips', () => {
		it('names the author of a message on hover', async () => {
			const wrapper = setup({
				messages: [
					message({
						sender: client,
					}),
				],
			});
			expect(tooltipText()).toBeNull();
			await hover(wrapper.find('.chat-message__avatar'));

			expect(tooltipText()).toBe('Emily Johnson');
		});

		it('names the actor of a system notice on hover', async () => {
			const wrapper = setup({
				messages: [
					message({
						sender: operator,
						system: {
							type: 'transferred',
						},
					}),
				],
			});
			await hover(wrapper.find('.chat-system-notice__avatar'));

			expect(tooltipText()).toBe('Alina Timoshenko');
		});

		// the SDK gives a message the server does not have yet no sender
		it.each([
			'sending',
			'failed',
		] as const)('names the operator on their own %s message that has no sender yet', async (status) => {
			const wrapper = setup({
				messages: [
					message({
						sender: undefined,
						sendId: 'send-1',
						status,
					}),
				],
			});
			expect(
				wrapper
					.findComponent({
						name: 'WtAvatar',
					})
					.props('username'),
			).toBe('Alina Timoshenko');
			await hover(wrapper.find('.chat-message__avatar'));

			expect(tooltipText()).toBe('Alina Timoshenko');
		});

		// an empty tooltip bubble is worse than none
		it('shows no tooltip for an author without a name', async () => {
			const nameless = {
				id: 'm-x',
				contact: {
					type: 'telegram',
				},
			};
			const wrapper = setup({
				messages: [
					message({
						sender: nameless,
					}),
				],
			});
			await hover(wrapper.find('.chat-message__avatar'));

			expect(tooltipText()).toBeNull();
		});
	});

	// a rejoined operator gets a new member id, but their contact stays the same
	it('still recognises the operator’s messages after they rejoined under a new member id', () => {
		const me = {
			id: 'm-me',
			contact: {
				name: 'Dania',
				type: 'webitel',
				sub: '164',
				iss: 'webitel',
			},
		};
		const rejoined = {
			id: 'm-me-2',
			contact: {
				...me.contact,
			},
		};
		const wrapper = setup({
			thread: thread({
				members: [
					me,
					client,
				],
			}),
			selfMemberId: me.id,
			messages: [
				message({
					sender: rejoined,
					seq: 3,
				}),
			],
			readStates: {
				[client.id]: {
					readUpToSeq: 3,
				},
			},
		});
		expect(wrapper.find('.message-status--read').exists()).toBe(true);
	});

	describe('a failed message', () => {
		const failed = (overrides = {}) =>
			message({
				sender: operator,
				seq: 3,
				status: 'failed',
				...overrides,
			});

		const setupFailed = ({
			props = {},
			message: overrides = {},
		}: {
			props?: Record<string, unknown>;
			message?: Record<string, unknown>;
		} = {}) =>
			mountWithChats(ChatHistory, {
				props: {
					thread: thread(),
					messages: [
						failed(overrides),
					],
					selfMemberId: operator.id,
					onRetry: vi.fn(() => Promise.resolve()),
					...props,
				},
				global: {
					config: {
						errorHandler: vi.fn(),
					},
				},
			});

		const retryButton = (wrapper: ReturnType<typeof setupFailed>) =>
			wrapper.find('.message-failure__retry');

		const reasonTooltip = async (wrapper: ReturnType<typeof setupFailed>) => {
			await hover(wrapper.find('.message-failure__reason'));
			return tooltipText();
		};

		it('shows the error and Retry in place of the time and ticks', () => {
			const meta = setupFailed().find('.chat-message__meta');
			expect(meta.find('.message-failure__reason').text()).toBe('Not sent');
			expect(meta.find('.message-failure__retry').text()).toBe('Retry');
			expect(meta.find('.message-status').exists()).toBe(false);
			expect(meta.text()).not.toMatch(/\d{1,2}:\d{2}/);
		});

		it.each([
			[
				'file_too_large',
				'File exceeds channel limit',
			],
			[
				'file_unavailable',
				'File is unavailable',
			],
			[
				'unsupported_media',
				'Unsupported file format',
			],
			[
				'recipient_unavailable',
				'Recipient is unreachable',
			],
			[
				'channel_unavailable',
				'Channel unavailable, try again later',
			],
			[
				'send_failed',
				'Not sent',
			],
		])('names the %s failure', (code, text) => {
			const wrapper = setupFailed({
				message: {
					failure: {
						code,
					},
				},
			});
			expect(wrapper.find('.message-failure__reason').text()).toBe(text);
		});

		it('keeps the channel’s own words for the tooltip', async () => {
			const withWords = setupFailed({
				message: {
					failure: {
						code: 'recipient_unavailable',
						message: 'Forbidden: bot was blocked by the user',
					},
				},
			});
			expect(withWords.find('.message-failure__reason').text()).toBe(
				'Recipient is unreachable',
			);
			expect(await reasonTooltip(withWords)).toBe(
				'Forbidden: bot was blocked by the user',
			);

			document.body.innerHTML = '';
			expect(await reasonTooltip(setupFailed())).toBeNull();
		});

		it.each([
			[
				'without onRetry',
				{
					onRetry: undefined,
				},
			],
			[
				'in readonly mode',
				{
					mode: ChatThreadMode.Readonly,
				},
			],
			[
				'in awaiting mode',
				{
					mode: ChatThreadMode.Awaiting,
				},
			],
		])('shows the error but no Retry %s', (_case, props) => {
			const wrapper = setupFailed({
				props,
			});
			expect(wrapper.find('.message-failure__reason').text()).toBe('Not sent');
			expect(retryButton(wrapper).exists()).toBe(false);
		});

		it('shows the error but no Retry on a message timeline.retry cannot resend', () => {
			const wrapper = setupFailed({
				message: {
					type: 'interactive',
				},
			});
			expect(wrapper.find('.message-failure__reason').text()).toBe('Not sent');
			expect(retryButton(wrapper).exists()).toBe(false);
		});

		it('shows nothing of it on someone else’s message', () => {
			const wrapper = setupFailed({
				message: {
					sender: client,
				},
			});
			expect(wrapper.find('.message-failure').exists()).toBe(false);
		});

		it('retries the message and stays busy until onRetry settles', async () => {
			const pending = deferred();
			const onRetry = vi.fn(() => pending.promise);
			const wrapper = setupFailed({
				props: {
					onRetry,
				},
			});

			await retryButton(wrapper).trigger('click');
			expect(onRetry).toHaveBeenCalledTimes(1);
			expect(onRetry).toHaveBeenCalledWith({
				message: wrapper.props('messages')[0],
			});
			expect(retryButton(wrapper).attributes('disabled')).toBeDefined();
			expect(retryButton(wrapper).attributes('aria-busy')).toBe('true');

			await retryButton(wrapper).trigger('click');
			expect(onRetry).toHaveBeenCalledTimes(1);

			pending.resolve();
			await flushPromises();
			expect(retryButton(wrapper).attributes('disabled')).toBeUndefined();
			expect(retryButton(wrapper).attributes('aria-busy')).toBe('false');
		});

		it('enables Retry again and passes the error on when onRetry rejects', async () => {
			const pending = deferred();
			const errorHandler = vi.fn();
			const wrapper = mountWithChats(ChatHistory, {
				props: {
					thread: thread(),
					messages: [
						failed(),
					],
					selfMemberId: operator.id,
					onRetry: () => pending.promise,
				},
				global: {
					config: {
						errorHandler,
					},
				},
			});

			await retryButton(wrapper).trigger('click');
			const error = new Error('offline');
			pending.reject(error);
			await flushPromises();
			expect(retryButton(wrapper).attributes('disabled')).toBeUndefined();
			expect(errorHandler).toHaveBeenCalledWith(
				error,
				expect.anything(),
				expect.anything(),
			);
		});

		it('draws its images as not-sent tiles with nothing to open', async () => {
			const wrapper = setupFailed({
				message: {
					images: [
						{
							id: 'img-1',
							url: 'https://example.test/a.png',
							mime: 'image/png',
						},
						{
							id: 'img-2',
							url: 'https://example.test/b.png',
							mime: 'image/png',
						},
					],
				},
			});
			expect(wrapper.findAll('.message-image-grid__cell--unsent')).toHaveLength(
				2,
			);
			expect(wrapper.find('.message-attachments img').exists()).toBe(false);
			expect(wrapper.find('button.message-image-grid__cell').exists()).toBe(
				false,
			);
		});

		it('gives its files the reason in place of the size and no download link', () => {
			const wrapper = setupFailed({
				message: {
					documents: [
						{
							id: 'doc-1',
							url: 'https://example.test/report.pdf',
							mime: 'application/pdf',
							name: 'report.pdf',
							size: 2048,
						},
					],
					failure: {
						code: 'file_too_large',
					},
				},
			});
			const file = wrapper.find('.message-file-card--unsent');
			expect(file.find('.message-file-card__name').text()).toBe('report.pdf');
			expect(file.find('.message-file-card__error').text()).toBe(
				'File exceeds channel limit',
			);
			expect(wrapper.find('a.message-file-card').exists()).toBe(false);
			expect(wrapper.find('.message-file-card__meta').exists()).toBe(false);
		});
	});

	it('text renders under the attachments', () => {
		const wrapper = setup({
			messages: [
				message({
					body: 'see the photo',
					images: [
						{
							id: 'i1',
							url: 'https://x/1.png',
						},
					],
				}),
			],
		});
		const bubble = wrapper.find('.chat-message__bubble').element;
		const grid = bubble.querySelector('[data-test="chat-image-grid"]');
		const text = bubble.querySelector('.message-text');

		expect(grid).not.toBeNull();
		expect(text?.textContent).toContain('see the photo');
		expect(
			// biome-ignore lint/style/noNonNullAssertion: asserted just above
			grid!.compareDocumentPosition(text!) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});

	it('shows a tombstone for deleted messages', () => {
		const wrapper = setup({
			messages: [
				message({
					deleted: true,
					body: undefined,
				}),
			],
		});
		expect(wrapper.text()).toContain('Message deleted');
	});

	// Review Focus #2
	it('does not render an empty bubble for content it cannot draw', () => {
		const wrapper = setup({
			messages: [
				message({
					body: undefined,
					location: {
						latitude: 1,
						longitude: 2,
					},
				}),
			],
		});
		expect(wrapper.text()).toContain('Unsupported message');
	});

	it('mounts the gallery only once an image is opened', async () => {
		const wrapper = setup({
			messages: [
				message({
					body: undefined,
					images: [
						{
							id: 'i1',
							url: 'https://x/1.png',
							width: 4,
							height: 3,
						},
					],
				}),
			],
		});
		// the gallery carries its own hidden confirm popup; keep it out of the page until needed
		expect(wrapper.find('.galleria-stub').exists()).toBe(false);

		await wrapper.find('.message-image-grid__cell').trigger('click');
		expect(wrapper.find('.galleria-stub').exists()).toBe(true);
	});

	it('opens a gallery download in a new tab with no opener or referrer', async () => {
		const open = vi.spyOn(window, 'open').mockReturnValue(null);
		const wrapper = setup({
			messages: [
				message({
					body: undefined,
					images: [
						{
							id: 'i1',
							url: 'https://x/1.png',
						},
					],
				}),
			],
		});

		await wrapper.find('.message-image-grid__cell').trigger('click');
		wrapper
			.findComponent({
				name: 'WtGalleria',
			})
			.vm.$emit('download', 0);

		expect(open).toHaveBeenCalledWith(
			'https://x/1.png',
			'_blank',
			'noopener,noreferrer',
		);
		open.mockRestore();
	});

	// the topmost entry anchors the scroll position while older items are prepended;
	// a divider must not, as a same-day page keeps its element in place
	it('marks only message and notice rows as scroll anchors', () => {
		const wrapper = setup({
			messages: [
				message({
					sender: client,
				}),
				message({
					sender: operator,
					system: {
						type: 'transferred',
					},
				}),
			],
		});
		const entries = wrapper.findAll('.chat-history__entry');
		expect(entries).toHaveLength(2);
		expect(entries[0].find('.chat-message').exists()).toBe(true);
		expect(
			wrapper.find('.chat-history__entry .chat-date-divider').exists(),
		).toBe(false);
	});

	it('shows the waiting line only in awaiting mode', async () => {
		const wrapper = setup({
			messages: [
				message(),
			],
			mode: ChatThreadMode.Awaiting,
		});
		expect(wrapper.find('.chat-history__awaiting').exists()).toBe(true);
		await wrapper.setProps({
			mode: ChatThreadMode.Active,
		});
		expect(wrapper.find('.chat-history__awaiting').exists()).toBe(false);
	});

	it('shows the top sentinel only while there is more history', async () => {
		const wrapper = setup({
			messages: [
				message(),
			],
			hasMore: false,
		});
		expect(wrapper.find('.chat-history__sentinel').exists()).toBe(false);
		await wrapper.setProps({
			hasMore: true,
		});
		expect(wrapper.find('.chat-history__sentinel').exists()).toBe(true);
	});

	it('shows one spinner while onLoadMore is pending and stops when it settles, even on failure', async () => {
		const pending = deferred();
		const onLoadMore = vi.fn(() => pending.promise);
		const wrapper = setup({
			messages: [
				message(),
			],
			hasMore: true,
			onLoadMore,
		});
		wrapper
			.findComponent({
				name: 'WtIntersectionObserver',
			})
			.vm.$emit('next');
		await flushPromises();
		expect(onLoadMore).toHaveBeenCalledTimes(1);
		expect(
			wrapper.find('.chat-history__sentinel').findAll('.wt-loader'),
		).toHaveLength(1);

		pending.reject(new Error('offline'));
		await flushPromises();
		expect(
			wrapper.find('.chat-history__sentinel').findAll('.wt-loader'),
		).toHaveLength(0);
	});
	it('renders the history-end slot after the last message, inside the scroller', () => {
		const wrapper = mountWithChats(ChatHistory, {
			props: {
				thread: thread(),
				messages: [
					message(),
				],
				selfMemberId: operator.id,
			},
			slots: {
				'history-end': '<button class="snooze" />',
			},
		});
		const content = wrapper.find('.chat-history__content');
		const last = content.element.lastElementChild;
		expect(last?.querySelector('.snooze')).not.toBeNull();
		// not an entry: the scroll anchor and the seen tracking skip it
		expect(last?.classList.contains('chat-history__entry')).toBe(false);
	});

	describe('the scroll-to-bottom badge', () => {
		// two screens above the end: far enough up for the button to show
		const scrolledUp = async (props: Record<string, unknown>) => {
			const scroller = mockScrollMetrics({
				scrollHeight: 2000,
				clientHeight: 400,
				scrollTop: 800,
			});
			const wrapper = setup({
				messages: [
					message(),
				],
				...props,
			});
			await flushPromises();
			scroller.scrollTo(wrapper.find('.chat-history__scroll').element, 800);
			await flushPromises();
			return wrapper;
		};

		afterEach(() => {
			vi.restoreAllMocks();
		});

		it('shows the unread count it is given', async () => {
			const wrapper = await scrolledUp({
				unreadCount: 120,
			});
			expect(wrapper.find('.scroll-to-bottom-btn__badge').text()).toBe('99+');
		});

		it.each([
			ChatThreadMode.Readonly,
			ChatThreadMode.Awaiting,
		])('shows none in %s mode', async (mode) => {
			const wrapper = await scrolledUp({
				unreadCount: 3,
				mode,
			});
			expect(wrapper.find('.scroll-to-bottom-btn').exists()).toBe(true);
			expect(wrapper.find('.scroll-to-bottom-btn__badge').exists()).toBe(false);
		});

		// the thread timeline counts unread messages; the history no longer does
		it('does not count arrivals itself', async () => {
			const wrapper = await scrolledUp({});
			await wrapper.setProps({
				messages: [
					...wrapper.props('messages'),
					message(),
				],
			});
			expect(wrapper.find('.scroll-to-bottom-btn__badge').exists()).toBe(false);
		});
	});

	describe('the New messages divider', () => {
		const messages = [
			message({
				sender: client,
			}),
			message({
				sender: client,
			}),
		];

		it('shows above the first unread message, outside the scroll anchors', () => {
			const wrapper = setup({
				messages,
				unreadFromId: messages[1].id,
			});
			const rows = wrapper.findAll('.chat-history__item');
			const dividerIndex = rows.findIndex((row) =>
				row.find('.chat-unread-divider').exists(),
			);
			expect(rows[dividerIndex].text()).toBe('New messages');
			expect(rows[dividerIndex].classes()).not.toContain('chat-history__entry');
			expect(rows[dividerIndex + 1].find('.chat-message').exists()).toBe(true);
			expect(wrapper.findAll('.chat-history__entry')).toHaveLength(2);
		});

		it.each([
			ChatThreadMode.Readonly,
			ChatThreadMode.Awaiting,
		])('does not show in %s mode', (mode) => {
			const wrapper = setup({
				messages,
				unreadFromId: messages[1].id,
				mode,
			});
			expect(wrapper.find('.chat-unread-divider').exists()).toBe(false);
		});

		describe('unread-seen', () => {
			let observed: {
				callback: IntersectionObserverCallback;
				options?: IntersectionObserverInit;
				disconnect: ReturnType<typeof vi.fn>;
			}[] = [];

			const intersect = (ratio: number) => {
				const { callback } = observed.at(-1) ?? {};
				callback?.(
					[
						{
							isIntersecting: ratio > 0,
							intersectionRatio: ratio,
						} as IntersectionObserverEntry,
					],
					{} as IntersectionObserver,
				);
			};

			beforeEach(() => {
				vi.useFakeTimers();
				observed = [];
				vi.stubGlobal(
					'IntersectionObserver',
					class {
						disconnect = vi.fn();
						constructor(
							callback: IntersectionObserverCallback,
							options?: IntersectionObserverInit,
						) {
							observed.push({
								callback,
								options,
								disconnect: this.disconnect,
							});
						}
						observe() {}
						unobserve() {}
					},
				);
			});

			afterEach(() => {
				vi.useRealTimers();
				vi.unstubAllGlobals();
			});

			const mountWithDivider = () =>
				setup({
					messages,
					unreadFromId: messages[1].id,
				});

			it('fires after 1.5 s fully in view, once', () => {
				const wrapper = mountWithDivider();
				intersect(1);
				vi.advanceTimersByTime(1499);
				expect(wrapper.emitted('unread-seen')).toBeUndefined();
				vi.advanceTimersByTime(1);
				expect(wrapper.emitted('unread-seen')).toHaveLength(1);

				intersect(0);
				intersect(1);
				vi.advanceTimersByTime(5000);
				expect(wrapper.emitted('unread-seen')).toHaveLength(1);
				expect(observed.at(-1)?.disconnect).toHaveBeenCalled();
			});

			// browsers report 0.99x for a fully visible element at a fractional position
			it('counts a ratio just under 1 as fully in view', () => {
				const wrapper = mountWithDivider();
				expect(observed.at(-1)?.options?.threshold).toBe(0.99);
				intersect(0.995);
				vi.advanceTimersByTime(1500);
				expect(wrapper.emitted('unread-seen')).toHaveLength(1);
			});

			it('starts over when the divider leaves the view or shows only in part', () => {
				const wrapper = mountWithDivider();
				intersect(1);
				vi.advanceTimersByTime(1000);
				intersect(0.5);
				vi.advanceTimersByTime(1000);
				intersect(1);
				vi.advanceTimersByTime(1000);
				expect(wrapper.emitted('unread-seen')).toBeUndefined();
				vi.advanceTimersByTime(500);
				expect(wrapper.emitted('unread-seen')).toHaveLength(1);
			});

			it('watches a new divider afresh when the anchor moves', async () => {
				const wrapper = mountWithDivider();
				intersect(1);
				vi.advanceTimersByTime(1500);
				await wrapper.setProps({
					unreadFromId: messages[0].id,
				});
				intersect(1);
				vi.advanceTimersByTime(1500);
				expect(wrapper.emitted('unread-seen')).toHaveLength(2);
			});
		});
	});

	describe('opening and the bottom', () => {
		const messages = [
			message({
				sender: client,
			}),
			message({
				sender: client,
			}),
		];

		/** where the New messages divider sits in the scrolled content */
		let dividerOffset = 0;

		const open = async (props: Record<string, unknown> = {}) => {
			const scroller = mockScrollMetrics({
				scrollHeight: 3000,
				clientHeight: 400,
			});
			vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
				function (this: Element) {
					const top = this.classList.contains('chat-history__unread')
						? dividerOffset - scroller.metrics.scrollTop
						: 0;
					return {
						top,
					} as DOMRect;
				},
			);
			const wrapper = setup({
				messages,
				...props,
			});
			// onBeforeStart runs a tick after the thread is set
			await nextTick();
			await nextTick();
			return {
				wrapper,
				scroller,
				el: wrapper.find('.chat-history__scroll').element,
			};
		};

		let resizeCallbacks: ResizeObserverCallback[] = [];

		/** [Claude] happy-dom never fires ResizeObserver: a layout shift, by hand */
		const resize = () => {
			for (const callback of resizeCallbacks) {
				callback([], {} as ResizeObserver);
			}
		};

		beforeEach(() => {
			vi.useFakeTimers({
				toFake: [
					'setTimeout',
					'clearTimeout',
				],
			});
			resizeCallbacks = [];
			vi.stubGlobal(
				'ResizeObserver',
				class {
					constructor(callback: ResizeObserverCallback) {
						resizeCallbacks.push(callback);
					}
					observe() {}
					unobserve() {}
					disconnect() {}
				},
			);
		});

		afterEach(() => {
			vi.useRealTimers();
			vi.unstubAllGlobals();
			vi.restoreAllMocks();
		});

		describe('with a New messages divider (D3)', () => {
			it('keeps the divider in place through layout shifts while opening', async () => {
				dividerOffset = 1000;
				const { scroller } = await open({
					unreadFromId: messages[1].id,
				});
				scroller.layout({
					clientHeight: 360,
				});
				resize();
				expect(scroller.metrics.scrollTop).toBe(910);
			});

			// e.g. a click on a message, then the composer grows
			it('leaves the view alone after the viewer took over', async () => {
				dividerOffset = 1000;
				const { scroller, el } = await open({
					unreadFromId: messages[1].id,
				});
				el.dispatchEvent(new Event('pointerdown'));
				scroller.layout({
					clientHeight: 360,
				});
				resize();
				expect(scroller.metrics.scrollTop).toBe(900);
			});

			it('opens with it a quarter down the viewport when it is above the bottom view', async () => {
				dividerOffset = 1000;
				const { scroller } = await open({
					unreadFromId: messages[1].id,
				});
				expect(scroller.metrics.scrollTop).toBe(900);
			});

			// seen would let the app mark everything below the divider read on open
			it('emits no seen when it opens held at the divider', async () => {
				dividerOffset = 1000;
				const { wrapper, scroller, el } = await open({
					unreadFromId: messages[1].id,
				});
				expect(scroller.metrics.scrollTop).toBe(900);
				expect(wrapper.emitted('bottom-change')).toEqual([
					[
						false,
					],
				]);
				// nor on a settle shift or a scroll event while held
				resize();
				scroller.scrollTo(el, 900);
				expect(wrapper.emitted('seen')).toBeUndefined();
			});

			it('emits seen when it opens at the bottom', async () => {
				const { wrapper } = await open();
				expect(wrapper.emitted('seen')).toEqual([
					[
						messages[1],
					],
				]);
			});

			it('opens at the bottom when it is in view there', async () => {
				dividerOffset = 2800;
				const { scroller } = await open({
					unreadFromId: messages[1].id,
				});
				expect(scroller.metrics.scrollTop).toBe(2600);
			});

			it('opens at the bottom in readonly mode', async () => {
				dividerOffset = 1000;
				const { scroller } = await open({
					unreadFromId: messages[1].id,
					mode: ChatThreadMode.Readonly,
				});
				expect(scroller.metrics.scrollTop).toBe(2600);
			});

			it('moves to it when it arrives shortly after the messages', async () => {
				dividerOffset = 1000;
				const { wrapper, scroller } = await open();
				expect(scroller.metrics.scrollTop).toBe(2600);
				vi.advanceTimersByTime(1000);
				await wrapper.setProps({
					unreadFromId: messages[1].id,
				});
				expect(scroller.metrics.scrollTop).toBe(900);
				expect(wrapper.emitted('bottom-change')).toEqual([
					[
						true,
					],
					[
						false,
					],
				]);
			});

			it('stays put when it arrives after the opening settled', async () => {
				dividerOffset = 1000;
				const { wrapper, scroller } = await open();
				vi.advanceTimersByTime(2000);
				await wrapper.setProps({
					unreadFromId: messages[1].id,
				});
				expect(scroller.metrics.scrollTop).toBe(2600);
			});

			it('does not pin the bottom after the viewer scrolled up', async () => {
				const { scroller, el } = await open();
				el.dispatchEvent(new Event('wheel'));
				scroller.scrollTo(el, 2000);
				scroller.layout({
					clientHeight: 360,
				});
				resize();
				expect(scroller.metrics.scrollTop).toBe(2000);
			});

			it('stays put when the viewer scrolled before it arrived', async () => {
				dividerOffset = 1000;
				const { wrapper, scroller, el } = await open();
				el.dispatchEvent(new Event('wheel'));
				scroller.scrollTo(el, 2000);
				await wrapper.setProps({
					unreadFromId: messages[1].id,
				});
				expect(scroller.metrics.scrollTop).toBe(2000);
			});

			it('lets an own message go to the bottom and does not return to the divider', async () => {
				dividerOffset = 1000;
				const { wrapper, scroller } = await open({
					unreadFromId: messages[1].id,
				});
				expect(scroller.metrics.scrollTop).toBe(900);
				await wrapper.setProps({
					messages: [
						...messages,
						message({
							sender: operator,
						}),
					],
				});
				// useChatScroll sends the view down for an own message
				expect(scroller.metrics.scrollTop).toBe(2600);
				await wrapper.setProps({
					messages: [
						...wrapper.props('messages'),
						message({
							sender: client,
						}),
					],
				});
				expect(scroller.metrics.scrollTop).toBe(2600);
			});
		});

		describe('bottom-change', () => {
			// the timeline treats the view as away until told, so it hears at once
			it('reports the bottom on opening, then changes only', async () => {
				const { wrapper, scroller, el } = await open();
				expect(wrapper.emitted('bottom-change')).toEqual([
					[
						true,
					],
				]);

				vi.advanceTimersByTime(2000);
				scroller.scrollTo(el, 2599);
				expect(wrapper.emitted('bottom-change')).toHaveLength(1);
				scroller.scrollTo(el, 2500);
				scroller.scrollTo(el, 2400);
				scroller.scrollTo(el, 2600);
				expect(wrapper.emitted('bottom-change')).toEqual([
					[
						true,
					],
					[
						false,
					],
					[
						true,
					],
				]);
			});

			it('takes scroll events while the opening pins the view for no change', async () => {
				const { wrapper, scroller, el } = await open();
				scroller.scrollTo(el, 2000);
				expect(wrapper.emitted('bottom-change')).toHaveLength(1);
			});

			it('reports at once when the viewer scrolls away while opening', async () => {
				const { wrapper, scroller, el } = await open();
				el.dispatchEvent(new Event('wheel'));
				scroller.scrollTo(el, 2000);
				expect(wrapper.emitted('bottom-change')).toEqual([
					[
						true,
					],
					[
						false,
					],
				]);
			});

			it('reports the true state once the opening settles', async () => {
				const { wrapper, scroller } = await open();
				// [Claude] no ResizeObserver here to re-pin the bottom after this shift
				scroller.layout({
					scrollHeight: 3500,
				});
				vi.advanceTimersByTime(2000);
				expect(wrapper.emitted('bottom-change')).toEqual([
					[
						true,
					],
					[
						false,
					],
				]);
			});

			it('reports not at the bottom after opening at the divider', async () => {
				dividerOffset = 1000;
				const { wrapper } = await open({
					unreadFromId: messages[1].id,
				});
				expect(wrapper.emitted('bottom-change')).toEqual([
					[
						false,
					],
				]);
				vi.advanceTimersByTime(2000);
				expect(wrapper.emitted('bottom-change')).toHaveLength(1);
			});

			it('reports afresh for the next thread', async () => {
				const { wrapper } = await open();
				vi.advanceTimersByTime(2000);
				await wrapper.setProps({
					thread: thread({
						id: 'thread-2',
					}),
				});
				await nextTick();
				expect(wrapper.emitted('bottom-change')).toEqual([
					[
						true,
					],
					[
						true,
					],
				]);
			});
		});
	});
});
