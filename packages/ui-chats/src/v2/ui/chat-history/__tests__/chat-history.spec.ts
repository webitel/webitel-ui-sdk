import { flushPromises } from '@vue/test-utils';
import type { MessageDelivery } from '@webitel/chat-web-sdk';
import { WtIcon } from '@webitel/ui-sdk/components';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
	bot,
	client,
	colleague,
	type MessageInput,
	message,
	operator,
	thread,
} from '../../../scripts/__tests__/fixtures';
import {
	type ChatHistoryMessage,
	type ChatMessageStatus,
	ChatThreadMode,
} from '../../../types';
import { deferred, mountWithChats } from '../../__tests__/mountWithChats';
import ChatHistory from '../chat-history.vue';

// [Claude] stubs for the components v2 loads on demand, rendered at once
vi.mock('../../lazyComponents', async (importOriginal) => ({
	...(await importOriginal<typeof import('../../lazyComponents')>()),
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
			'history',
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

		describe('with 2+ attachments', () => {
			const twoImages = [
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
			];
			const fiveFiles = {
				images: twoImages,
				documents: [
					'a.txt',
					'b.txt',
					'c.txt',
				].map((name) => ({
					id: name,
					name,
					mime: 'text/plain',
				})),
			};

			it('counts the files that were not sent', () => {
				const wrapper = setupFailed({
					message: {
						images: twoImages,
					},
				});
				expect(wrapper.find('.message-failure__reason').text()).toBe(
					'2 files not sent',
				);
			});

			it('counts in the operator’s language', async () => {
				const wrapper = setupFailed({
					message: fiveFiles,
				});
				// legacy: false, so $i18n is the global composer
				(
					wrapper.vm.$i18n as unknown as {
						locale: string;
					}
				).locale = 'uk';
				await flushPromises();
				expect(wrapper.find('.message-failure__reason').text()).toBe(
					'Не надіслано файлів: 5',
				);
			});

			it('keeps the reason of any other failure', () => {
				const wrapper = setupFailed({
					message: {
						images: twoImages,
						failure: {
							code: 'file_too_large',
						},
					},
				});
				expect(wrapper.find('.message-failure__reason').text()).toBe(
					'File exceeds channel limit',
				);
			});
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

		it('does not tell to try a file again when no Retry is offered', () => {
			const wrapper = setupFailed({
				props: {
					mode: ChatThreadMode.Readonly,
				},
				message: {
					documents: [
						{
							id: 'doc-1',
							mime: 'application/pdf',
							name: 'report.pdf',
						},
					],
				},
			});
			expect(retryButton(wrapper).exists()).toBe(false);
			expect(
				wrapper
					.find('.message-file-card--unsent .message-file-card__error')
					.text(),
			).toBe('Error sending file');
		});

		it('tells to try a file again when it was not sent for no named reason', () => {
			const wrapper = setupFailed({
				message: {
					documents: [
						{
							id: 'doc-1',
							mime: 'application/pdf',
							name: 'report.pdf',
						},
					],
				},
			});
			const file = wrapper.find('.message-file-card--unsent');
			expect(file.find('.message-file-card__error').text()).toBe(
				'Error sending file. Please try again',
			);
			expect(file.findComponent(WtIcon).props('icon')).toBe('file-blocked');
			expect(wrapper.find('.message-failure__reason').text()).toBe('Not sent');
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

	// [Claude] 20:30 and 21:30 UTC on Sep 15 are 23:30 on Sep 15 and 00:30 on Sep 16 in Kyiv
	describe('time zone', () => {
		const lateEvening = () => [
			message({
				createdAt: Date.UTC(2026, 8, 15, 20, 30),
			}),
			message({
				createdAt: Date.UTC(2026, 8, 15, 21, 30),
				sender: operator,
				system: {
					type: 'transferred',
				},
			}),
		];

		const shown = (wrapper: ReturnType<typeof setup>) => ({
			dividers: wrapper
				.findAll('.chat-date-divider')
				.map((divider) => divider.text()),
			times: [
				wrapper.find('.chat-message__meta').text(),
				wrapper.find('.chat-system-notice__time').text(),
			],
		});

		afterEach(() => {
			vi.restoreAllMocks();
		});

		it('puts the dividers and times in the timeZone it is given', () => {
			expect(
				shown(
					setup({
						messages: lateEvening(),
						timeZone: 'UTC',
					}),
				),
			).toEqual({
				dividers: [
					expect.stringContaining('September 15'),
				],
				times: [
					'20:30',
					'• 21:30',
				],
			});
			expect(
				shown(
					setup({
						messages: lateEvening(),
						timeZone: 'Europe/Kyiv',
					}),
				),
			).toEqual({
				dividers: [
					expect.stringContaining('September 15'),
					expect.stringContaining('September 16'),
				],
				times: [
					'23:30',
					'• 00:30',
				],
			});
		});

		it('uses the browser’s time zone without one', () => {
			const browser = Intl.DateTimeFormat().resolvedOptions();
			vi.spyOn(
				Intl.DateTimeFormat.prototype,
				'resolvedOptions',
			).mockReturnValue({
				...browser,
				timeZone: 'Europe/Kyiv',
			});
			expect(
				shown(
					setup({
						messages: lateEvening(),
					}),
				).times,
			).toEqual([
				'23:30',
				'• 00:30',
			]);
		});
	});

	// [Claude] ADR 0004 addendum: messages with their own answers and only a threadId
	describe('without a thread, for messages that carry their own author, delivery and member change', () => {
		type OwnFields = Pick<
			ChatHistoryMessage,
			'author' | 'delivery' | 'memberChange'
		>;

		const own = (
			fields: OwnFields,
			overrides: MessageInput = {},
		): ChatHistoryMessage => ({
			...message(overrides),
			...fields,
		});

		const delivery = (
			status: ChatMessageStatus,
			mine = true,
		): MessageDelivery => ({
			mine,
			status,
			readBy: [],
			deliveredTo: [],
		});

		const setupOwn = (props = {}) =>
			mountWithChats(ChatHistory, {
				props: {
					threadId: 'thread-1',
					messages: [],
					...props,
				},
				global: {
					config: {
						errorHandler: vi.fn(),
					},
				},
			});

		const avatarOf = (row: ReturnType<ReturnType<typeof setupOwn>['find']>) =>
			row.findComponent({
				name: 'WtAvatar',
			});

		it('puts self on the outgoing side, unnamed, and member and bot on the other, named', () => {
			const wrapper = setupOwn({
				messages: [
					own(
						{
							author: 'self',
						},
						{
							sender: undefined,
						},
					),
					own(
						{
							author: 'member',
						},
						{
							sender: operator,
						},
					),
					own(
						{
							author: 'bot',
						},
						{
							sender: bot,
						},
					),
				],
			});
			const [self, member, botRow] = wrapper.findAll('.chat-message');

			expect(self.classes()).toContain('chat-message--outgoing');
			expect(avatarOf(self).props('username')).toBeFalsy();
			expect(avatarOf(self).props('src')).toBeFalsy();

			expect(member.classes()).not.toContain('chat-message--outgoing');
			expect(avatarOf(member).props('username')).toBe('Alina Timoshenko');
			expect(avatarOf(member).props('bot')).toBe(false);

			expect(botRow.classes()).not.toContain('chat-message--outgoing');
			expect(avatarOf(botRow).props('username')).toBe('Helper');
			expect(avatarOf(botRow).props('bot')).toBe(true);
		});

		it.each([
			[
				'sending',
				'history',
			],
			[
				'sent',
				null,
			],
			[
				'delivered',
				'chat-message-status-sent',
			],
			[
				'read',
				'chat-message-status-read',
			],
		] as const)('shows the %s delivery of an own message as its icon', (status, icon) => {
			const wrapper = setupOwn({
				messages: [
					own({
						author: 'self',
						delivery: delivery(status),
					}),
				],
			});
			const statusIcon = wrapper
				.findAllComponents(WtIcon)
				.find((wtIcon) => wtIcon.classes('message-status'));
			expect(statusIcon?.props('icon') ?? null).toBe(icon);
		});

		it('shows no ticks on others’, deleted or system messages', () => {
			const wrapper = setupOwn({
				messages: [
					own({
						author: 'member',
						delivery: delivery('read', false),
					}),
					own(
						{
							author: 'self',
							delivery: delivery('read'),
						},
						{
							deleted: true,
						},
					),
					own(
						{
							author: 'system',
							delivery: delivery('read'),
							memberChange: undefined,
						},
						{
							system: {
								type: 'transferred',
							},
						},
					),
				],
			});
			expect(wrapper.find('.message-status').exists()).toBe(false);
		});

		it('shows the failure and a Retry that calls onRetry with the message', async () => {
			const failed = own(
				{
					author: 'self',
					delivery: delivery('failed'),
				},
				{
					sender: client,
					status: 'failed',
				},
			);
			const onRetry = vi.fn(() => Promise.resolve());
			const wrapper = setupOwn({
				messages: [
					failed,
				],
				onRetry,
			});
			expect(wrapper.find('.message-failure__reason').text()).toBe('Not sent');

			await wrapper.find('.message-failure__retry').trigger('click');
			expect(onRetry).toHaveBeenCalledWith({
				message: failed,
			});
		});

		it('names the member of a member change, else the sender or the backend’s text', () => {
			const wrapper = setupOwn({
				messages: [
					own(
						{
							author: 'system',
							memberChange: {
								type: 'member_added',
								member: {
									id: operator.id,
									contact: operator.contact,
								},
							},
						},
						{
							sender: colleague,
							system: {
								type: 'member_added',
							},
						},
					),
					own(
						{
							author: 'system',
							memberChange: undefined,
						},
						{
							sender: colleague,
							system: {
								type: 'transferred',
							},
						},
					),
					own(
						{
							author: 'system',
							memberChange: undefined,
						},
						{
							sender: undefined,
							body: 'Flow says hi',
							system: {
								type: 'flow_custom',
							},
						},
					),
				],
			});
			const texts = wrapper
				.findAll('.chat-system-notice__text')
				.map((text) => text.text());
			expect(texts).toEqual([
				'Alina Timoshenko joined the chat',
				'Oleh Bondar transferred the chat',
				'Flow says hi',
			]);
		});

		it('closes the gallery when threadId changes', async () => {
			const wrapper = setupOwn({
				messages: [
					own(
						{
							author: 'member',
						},
						{
							body: undefined,
							images: [
								{
									id: 'i1',
									url: 'https://x/1.png',
									width: 4,
									height: 3,
								},
							],
						},
					),
				],
			});
			await wrapper.find('.message-image-grid__cell').trigger('click');
			expect(wrapper.find('.galleria-stub').exists()).toBe(true);

			await wrapper.setProps({
				threadId: 'thread-2',
			});
			expect(wrapper.find('.galleria-stub').exists()).toBe(false);
		});
	});
});
