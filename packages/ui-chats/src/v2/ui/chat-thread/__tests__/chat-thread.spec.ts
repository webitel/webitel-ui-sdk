import { flushPromises } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

import { message, operator, thread } from '../../../scripts/__tests__/fixtures';
import { ChatThreadMode } from '../../../types';
import { deferred, mountWithChats } from '../../__tests__/mountWithChats';
import ChatThread from '../chat-thread.vue';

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
	mountWithChats(ChatThread, {
		attachTo: document.body,
		props: {
			thread: thread(),
			messages: [
				message(),
			],
			selfMemberId: operator.id,
			...props,
		},
	});

describe('ChatThread', () => {
	it('shows the composer only in active mode', async () => {
		const wrapper = setup({
			mode: ChatThreadMode.Active,
		});
		expect(wrapper.find('.chat-composer').exists()).toBe(true);
		await wrapper.setProps({
			mode: ChatThreadMode.Readonly,
		});
		expect(wrapper.find('.chat-composer').exists()).toBe(false);
		await wrapper.setProps({
			mode: ChatThreadMode.Awaiting,
		});
		expect(wrapper.find('.chat-composer').exists()).toBe(false);
	});

	// Review Focus #3
	it('drops the draft when the thread changes', async () => {
		const wrapper = setup();
		await wrapper.find('textarea').setValue('half-written');
		await wrapper.setProps({
			thread: thread({
				id: 'thread-2',
			}),
		});
		expect(wrapper.find('textarea').element.value).toBe('');
	});

	// Review Focus #3
	it('does not let a late send from the previous thread clear the new draft', async () => {
		const pending = deferred();
		const wrapper = setup({
			onSend: vi.fn(() => pending.promise),
		});
		await wrapper.find('textarea').setValue('first');
		await wrapper.find('.chat-composer__send').trigger('click');
		await wrapper.setProps({
			thread: thread({
				id: 'thread-2',
			}),
		});
		await wrapper.find('textarea').setValue('second');
		pending.resolve();
		await flushPromises();
		expect(wrapper.find('textarea').element.value).toBe('second');
	});

	describe('when the chat is switched mid-attach', () => {
		const { createObjectURL, revokeObjectURL } = URL;

		afterEach(() => {
			URL.createObjectURL = createObjectURL;
			URL.revokeObjectURL = revokeObjectURL;
		});

		const pickFile = async (wrapper: ReturnType<typeof setup>) => {
			const input = wrapper.find('[data-test="chat-attach-input"]');
			Object.defineProperty(input.element, 'files', {
				value: [
					new File(
						[
							'x',
						],
						'a.png',
						{
							type: 'image/png',
						},
					),
				],
				configurable: true,
			});
			await input.trigger('change');
		};

		const setupAttach = (props = {}) =>
			mountWithChats(ChatThread, {
				attachTo: document.body,
				props: {
					thread: thread(),
					messages: [
						message(),
					],
					selfMemberId: operator.id,
					...props,
				},
				global: {
					stubs: {
						teleport: true,
					},
				},
			});

		// Review Focus #1
		it('a pending attach in one chat never holds or releases the next chat’s composer', async () => {
			URL.createObjectURL = vi.fn(() => 'blob:test/1');
			URL.revokeObjectURL = vi.fn();
			const pending = deferred();
			const onSend = vi.fn().mockResolvedValue(undefined);
			const wrapper = setupAttach({
				onAttach: vi.fn(() => pending.promise),
				onSend,
			});
			await pickFile(wrapper);
			await wrapper.find('[data-test="chat-attach-send"]').trigger('click');
			await flushPromises();
			expect(
				wrapper.find('.chat-composer__send').attributes('disabled'),
			).toBeDefined();

			await wrapper.setProps({
				thread: thread({
					id: 'thread-2',
				}),
			});
			await wrapper.find('textarea').setValue('in the next chat');
			expect(
				wrapper.find('.chat-composer__send').attributes('disabled'),
			).toBeUndefined();

			pending.resolve();
			await flushPromises();
			await wrapper.find('.chat-composer__send').trigger('click');
			await flushPromises();
			expect(onSend).toHaveBeenCalledWith('in the next chat');
			wrapper.unmount();
		});

		// Review Focus #1
		it('drops the open modal and revokes its previews', async () => {
			URL.createObjectURL = vi.fn(() => 'blob:test/1');
			URL.revokeObjectURL = vi.fn();
			const wrapper = setupAttach({
				onAttach: vi.fn(),
			});
			await pickFile(wrapper);
			expect(wrapper.find('[data-test="chat-attach-modal"]').exists()).toBe(
				true,
			);

			await wrapper.setProps({
				thread: thread({
					id: 'thread-2',
				}),
			});
			expect(wrapper.find('[data-test="chat-attach-modal"]').exists()).toBe(
				false,
			);
			expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test/1');
			wrapper.unmount();
		});
	});

	// spec §4: per-thread drafts via v-model:draft="drafts[thread.id]", undefined until typed
	it('reports draft changes to a v-model:draft bound to an undefined value', async () => {
		const onUpdateDraft = vi.fn();
		const wrapper = setup({
			draft: undefined,
			'onUpdate:draft': onUpdateDraft,
		});
		await wrapper.find('textarea').setValue('per-thread');
		expect(onUpdateDraft).toHaveBeenLastCalledWith('per-thread');
	});

	it('clears the composer draft on clear()', async () => {
		const wrapper = setup();
		await wrapper.find('textarea').setValue('half-written');
		wrapper.vm.clear();
		await nextTick();
		expect(wrapper.find('textarea').element.value).toBe('');
	});

	it('reports the cleared draft to a v-model:draft on clear()', async () => {
		const onUpdateDraft = vi.fn();
		const wrapper = setup({
			draft: 'from app',
			'onUpdate:draft': onUpdateDraft,
		});
		wrapper.vm.clear();
		expect(onUpdateDraft).toHaveBeenLastCalledWith('');
	});

	it('does nothing on clear() without a composer', () => {
		const wrapper = setup({
			mode: ChatThreadMode.Readonly,
		});
		expect(() => wrapper.vm.clear()).not.toThrow();
		expect(wrapper.find('.chat-composer').exists()).toBe(false);
	});

	it('puts the focus in the composer field on focus()', () => {
		const wrapper = setup();
		wrapper.vm.focus();
		expect(document.activeElement).toBe(wrapper.find('textarea').element);
	});

	it('tells whether the focus is in the composer field with isFocused()', () => {
		const wrapper = setup();
		expect(wrapper.vm.isFocused()).toBe(false);
		(wrapper.find('textarea').element as HTMLTextAreaElement).focus();
		expect(wrapper.vm.isFocused()).toBe(true);
		(wrapper.find('textarea').element as HTMLTextAreaElement).blur();
		expect(wrapper.vm.isFocused()).toBe(false);
	});

	it('does nothing on focus() and is not focused without a composer', () => {
		const wrapper = setup({
			mode: ChatThreadMode.Readonly,
		});
		expect(() => wrapper.vm.focus()).not.toThrow();
		expect(wrapper.vm.isFocused()).toBe(false);
	});

	it('forwards the actions slot to the composer', () => {
		const wrapper = mountWithChats(ChatThread, {
			props: {
				thread: thread(),
				messages: [],
				selfMemberId: operator.id,
			},
			slots: {
				actions: '<button class="quick-reply" />',
			},
		});
		expect(wrapper.find('.chat-composer .quick-reply').exists()).toBe(true);
	});
	it('forwards onRetry to the history', async () => {
		const failed = message({
			sender: operator,
			status: 'failed',
		});
		const onRetry = vi.fn(() => Promise.resolve());
		const wrapper = setup({
			messages: [
				failed,
			],
			onRetry,
		});
		await wrapper.find('.message-failure__retry').trigger('click');
		expect(onRetry).toHaveBeenCalledWith({
			message: failed,
		});
	});

	it('forwards the history-end slot to the history', () => {
		const wrapper = mountWithChats(ChatThread, {
			props: {
				thread: thread(),
				messages: [],
				selfMemberId: operator.id,
			},
			slots: {
				'history-end': '<button class="snooze" />',
			},
		});
		expect(wrapper.find('.chat-history .snooze').exists()).toBe(true);
	});

	describe('compose', () => {
		it('fires once per divider when the operator types under it', async () => {
			const wrapper = setup({
				unreadFromId: 'msg-a',
			});
			await wrapper.find('textarea').setValue('h');
			await wrapper.find('textarea').setValue('hi');
			expect(wrapper.emitted('compose')).toHaveLength(1);

			await wrapper.setProps({
				unreadFromId: 'msg-b',
			});
			await wrapper.find('textarea').setValue('hi!');
			expect(wrapper.emitted('compose')).toHaveLength(2);
		});

		it('does not fire without a divider', async () => {
			const wrapper = setup();
			await wrapper.find('textarea').setValue('hi');
			expect(wrapper.emitted('compose')).toBeUndefined();
		});

		it('does not fire on a programmatic change of the draft', async () => {
			const wrapper = setup({
				unreadFromId: 'msg-a',
				draft: '',
				'onUpdate:draft': () => {},
			});
			await wrapper.setProps({
				draft: 'restored',
			});
			(
				wrapper.vm as unknown as {
					clear: () => void;
				}
			).clear();
			await nextTick();
			expect(wrapper.emitted('compose')).toBeUndefined();
		});
	});

	it('re-emits bottom-change', () => {
		const wrapper = setup();
		wrapper
			.findComponent({
				name: 'ChatHistory',
			})
			.vm.$emit('bottom-change', false);
		expect(wrapper.emitted('bottom-change')).toEqual([
			[
				false,
			],
		]);
	});

	it('passes the divider on and re-emits unread-seen', async () => {
		const first = message();
		const wrapper = setup({
			messages: [
				first,
			],
			unreadFromId: first.id,
		});
		expect(wrapper.find('.chat-unread-divider').exists()).toBe(true);
		wrapper
			.findComponent({
				name: 'ChatHistory',
			})
			.vm.$emit('unread-seen');
		expect(wrapper.emitted('unread-seen')).toHaveLength(1);
	});
});
