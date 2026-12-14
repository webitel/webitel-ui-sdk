import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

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
				}),
				message({
					sender: operator,
				}),
			],
		});
		const rows = wrapper.findAll('.chat-message');
		expect(rows[0].find('.message-status').exists()).toBe(false);
		expect(rows[1].find('.message-status').exists()).toBe(true);
	});

	it('marks a failed message of the operator’s own', () => {
		const wrapper = setup({
			messages: [
				message({
					sender: operator,
					status: 'failed',
				}),
			],
		});
		expect(wrapper.find('.message-status--failed').exists()).toBe(true);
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

	describe('avatar tooltips', () => {
		const hover = async (
			activator: ReturnType<ReturnType<typeof setup>['find']>,
		) => {
			await activator.trigger('mouseenter');
			await flushPromises();
		};

		it('names the author of a message on hover', async () => {
			const wrapper = setup({
				messages: [
					message({
						sender: client,
					}),
				],
			});
			const activator = wrapper.find('.chat-message .wt-tooltip__activator');

			expect(wrapper.find('.wt-tooltip__floating').exists()).toBe(false);
			await hover(activator);

			expect(wrapper.find('.wt-tooltip__floating').text()).toBe(
				'Emily Johnson',
			);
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
			await hover(wrapper.find('.chat-system-notice .wt-tooltip__activator'));

			expect(wrapper.find('.wt-tooltip__floating').text()).toBe(
				'Alina Timoshenko',
			);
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
			await hover(wrapper.find('.chat-message .wt-tooltip__activator'));

			expect(wrapper.find('.wt-tooltip__floating').exists()).toBe(false);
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
				}),
			],
		});
		expect(wrapper.find('.message-status').exists()).toBe(true);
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

		await wrapper.find('.message-attachments__image').trigger('click');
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

		await wrapper.find('.message-attachments__image').trigger('click');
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
});
