import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

import { ChatAction } from '../chat-footer/modules/user-input/enums/ChatAction.enum';
import TheChatContainer from '../the-chat-container.vue';
import type { ResultCallbacks } from '../utils/ResultCallbacks.types';

vi.mock('vue-i18n', async (importOriginal) => ({
	...(await importOriginal<typeof import('vue-i18n')>()),
	useI18n: () => ({
		t: (key: string) => key,
	}),
}));

const SEND = `action:${ChatAction.SendMessage}`;

const setup = () =>
	mount(TheChatContainer, {
		props: {
			messages: [],
			chatId: 'chat-1',
		},
		global: {
			stubs: {
				MessagesContainer: true,
				ChatInputActionsBar: true,
				ChatTextField: {
					name: 'ChatTextField',
					props: [
						'text',
					],
					emits: [
						'update:text',
						'enter',
					],
					template: '<div />',
				},
			},
		},
	});

const field = (wrapper: ReturnType<typeof setup>) =>
	wrapper.findComponent({
		name: 'ChatTextField',
	});

const type = async (wrapper: ReturnType<typeof setup>, text: string) => {
	field(wrapper).vm.$emit('update:text', text);
	await wrapper.vm.$nextTick();
};

const press = async (wrapper: ReturnType<typeof setup>) => {
	field(wrapper).vm.$emit('enter');
	await wrapper.vm.$nextTick();
};

const callbacks = (wrapper: ReturnType<typeof setup>, call = 0) =>
	wrapper.emitted<
		[
			string,
			Required<ResultCallbacks>,
		]
	>(SEND)?.[call]?.[1];

describe('TheChatContainer draft', () => {
	it('does not send an empty text', async () => {
		const wrapper = setup();

		await type(wrapper, '  \n ');
		await press(wrapper);

		expect(wrapper.emitted(SEND)).toBeUndefined();
	});

	it('does not send the same text twice while it is in flight', async () => {
		const wrapper = setup();

		await type(wrapper, 'hi');
		await press(wrapper);
		await press(wrapper);

		expect(wrapper.emitted(SEND)).toHaveLength(1);
	});

	it('allows a retry after an error', async () => {
		const wrapper = setup();

		await type(wrapper, 'hi');
		await press(wrapper);
		callbacks(wrapper)?.onError(new Error('failed'));
		await press(wrapper);

		expect(wrapper.emitted(SEND)).toHaveLength(2);
	});

	it('resets on a chat change', async () => {
		const wrapper = setup();

		await type(wrapper, 'hi');
		await wrapper.setProps({
			chatId: 'chat-2',
		});

		expect(field(wrapper).props('text')).toBe('');
	});

	it('keeps the new draft when the previous chat confirms late', async () => {
		const wrapper = setup();

		await type(wrapper, 'first');
		await press(wrapper);
		await wrapper.setProps({
			chatId: 'chat-2',
		});
		await type(wrapper, 'second');
		callbacks(wrapper)?.onSuccess();
		await wrapper.vm.$nextTick();

		expect(field(wrapper).props('text')).toBe('second');
	});
});
