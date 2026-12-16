import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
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
});
