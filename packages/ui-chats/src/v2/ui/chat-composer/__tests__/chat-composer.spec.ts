import { flushPromises } from '@vue/test-utils';
import {
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from 'vitest';
import { nextTick } from 'vue';

import { ChatComposerAction } from '../../../types';
import { deferred, mountWithChats } from '../../__tests__/mountWithChats';
import ChatComposer from '../chat-composer.vue';
import AttachFilesModal from '../components/attach-files-modal.vue';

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

// happy-dom has no execCommand; returning false sends insert-text-at-cursor
// down its own setRangeText + input-event fallback, as older browsers do
beforeAll(() => {
	if (typeof document.execCommand !== 'function') {
		document.execCommand = () => false;
	}
});

const setup = (props = {}) =>
	mountWithChats(ChatComposer, {
		props,
		attachTo: document.body,
	});

const type = async (wrapper: ReturnType<typeof setup>, text: string) => {
	await wrapper.find('textarea').setValue(text);
};
const pressEnter = (wrapper: ReturnType<typeof setup>, shiftKey = false) =>
	wrapper.find('textarea').trigger('keydown', {
		key: 'Enter',
		shiftKey,
	});

describe('ChatComposer', () => {
	it('sends the draft and clears it once onSend resolves', async () => {
		const onSend = vi.fn().mockResolvedValue(undefined);
		const wrapper = setup({
			onSend,
		});
		await type(wrapper, 'Hello');
		await wrapper.find('.chat-composer__send').trigger('click');
		await flushPromises();
		expect(onSend).toHaveBeenCalledWith('Hello');
		expect(wrapper.find('textarea').element.value).toBe('');
	});

	it('locks while pending, keeps the draft and passes the error on when onSend rejects', async () => {
		const pending = deferred();
		const onSend = vi.fn(() => pending.promise);
		const errorHandler = vi.fn();
		const wrapper = mountWithChats(ChatComposer, {
			props: {
				onSend,
			},
			attachTo: document.body,
			global: {
				config: {
					errorHandler,
				},
			},
		});
		await type(wrapper, 'Hello');
		await wrapper.find('.chat-composer__send').trigger('click');
		expect(wrapper.find('textarea').element.disabled).toBe(true);
		// browsers drop focus from a disabled field; happy-dom does not, so do it here
		wrapper.find('textarea').element.blur();

		const error = new Error('boom');
		pending.reject(error);
		await flushPromises();
		expect(wrapper.find('textarea').element.disabled).toBe(false);
		expect(wrapper.find('textarea').element.value).toBe('Hello');
		expect(errorHandler).toHaveBeenCalledWith(
			error,
			expect.anything(),
			expect.anything(),
		); // back in the field, ready to retry
		expect(document.activeElement).toBe(wrapper.find('textarea').element);
	});

	// Review Focus #4
	it('does not send twice while a send is pending', async () => {
		const pending = deferred();
		const onSend = vi.fn(() => pending.promise);
		const wrapper = setup({
			onSend,
		});
		await type(wrapper, 'Hello');
		await pressEnter(wrapper);
		await pressEnter(wrapper);
		await wrapper.find('.chat-composer__send').trigger('click');
		expect(onSend).toHaveBeenCalledTimes(1);
		pending.resolve();
		await flushPromises();
	});

	it('ignores an empty or whitespace draft', async () => {
		const onSend = vi.fn().mockResolvedValue(undefined);
		const wrapper = setup({
			onSend,
		});
		await type(wrapper, '   ');
		await pressEnter(wrapper);
		expect(onSend).not.toHaveBeenCalled();
	});

	it('sends on Enter, not on Shift+Enter, and not at all with submitOnEnter off', async () => {
		const onSend = vi.fn().mockResolvedValue(undefined);
		const wrapper = setup({
			onSend,
		});
		await type(wrapper, 'a');
		await pressEnter(wrapper, true);
		expect(onSend).not.toHaveBeenCalled();
		await pressEnter(wrapper);
		expect(onSend).toHaveBeenCalledTimes(1);

		const off = setup({
			onSend: vi.fn(),
			submitOnEnter: false,
		});
		await type(off, 'a');
		await pressEnter(off);
		expect(off.props('onSend')).not.toHaveBeenCalled();
	});

	it('renders only the actions it is given', () => {
		const wrapper = setup({
			actions: [
				ChatComposerAction.Send,
			],
		});
		expect(wrapper.find('.chat-composer__attach').exists()).toBe(false);
		expect(wrapper.find('.emoji-stub').exists()).toBe(false);
		expect(wrapper.find('.chat-composer__send').exists()).toBe(true);
	});

	it('lets slot content insert text into the draft', async () => {
		const wrapper = mountWithChats(ChatComposer, {
			attachTo: document.body,
			slots: {
				actions: `<template #actions="{ insertText }"><button class="quick-reply" @click="insertText('Thanks!')" /></template>`,
			},
		});
		await wrapper.find('.quick-reply').trigger('click');
		expect(wrapper.find('textarea').element.value).toContain('Thanks!');
	});

	it('lets slot content clear the draft', async () => {
		const wrapper = mountWithChats(ChatComposer, {
			attachTo: document.body,
			slots: {
				actions: `<template #actions="{ clear }"><button class="quick-reply" @click="clear()" /></template>`,
			},
		});
		await type(wrapper, 'Hello');
		await wrapper.find('.quick-reply').trigger('click');
		expect(wrapper.find('textarea').element.value).toBe('');
	});

	it('inserts a picked emoji', async () => {
		const wrapper = setup();
		await wrapper.find('.emoji-stub').trigger('click');
		expect(wrapper.find('textarea').element.value).toContain('🙂');
	});

	it('works as a controlled v-model:draft', async () => {
		const wrapper = setup({
			draft: 'from app',
			'onUpdate:draft': (value: string) =>
				wrapper.setProps({
					draft: value,
				}),
		});
		expect(wrapper.find('textarea').element.value).toBe('from app');
		await type(wrapper, 'edited');
		expect(wrapper.props('draft')).toBe('edited');
	});

	it('clears the draft on clear() and keeps the focus in the field', async () => {
		const wrapper = setup();
		await type(wrapper, 'half-written');
		const field = wrapper.find('textarea').element;
		field.focus();

		wrapper.vm.clear();
		await nextTick();

		expect(field.value).toBe('');
		expect(document.activeElement).toBe(field);
	});

	it('reports the cleared draft to a controlled v-model:draft on clear()', async () => {
		const wrapper = setup({
			draft: 'from app',
			'onUpdate:draft': (value: string) =>
				wrapper.setProps({
					draft: value,
				}),
		});
		wrapper.vm.clear();
		await nextTick();
		expect(wrapper.props('draft')).toBe('');
		expect(wrapper.find('textarea').element.value).toBe('');
	});

	describe('attaching files', () => {
		const { createObjectURL, revokeObjectURL } = URL;
		let urlCount = 0;
		let mounted: ReturnType<typeof setupAttach> | null = null;

		beforeEach(() => {
			urlCount = 0;
			URL.createObjectURL = vi.fn(() => `blob:test/${++urlCount}`);
			URL.revokeObjectURL = vi.fn();
		});

		afterEach(() => {
			mounted?.unmount();
			mounted = null;
			URL.createObjectURL = createObjectURL;
			URL.revokeObjectURL = revokeObjectURL;
		});

		const setupAttach = (props = {}, options = {}) => {
			mounted = mountWithChats(ChatComposer, {
				props,
				attachTo: document.body,
				// the menu and the modal render in place, not in <body>
				global: {
					stubs: {
						teleport: true,
					},
				},
				...options,
			});
			return mounted;
		};

		const makeFile = (name = 'a.png', type = 'image/png') =>
			new File(
				[
					'x',
				],
				name,
				{
					type,
				},
			);

		const input = (wrapper: ReturnType<typeof setupAttach>) =>
			wrapper.find<HTMLInputElement>('[data-test="chat-attach-input"]');

		const pick = async (
			wrapper: ReturnType<typeof setupAttach>,
			files: File[],
		) => {
			Object.defineProperty(input(wrapper).element, 'files', {
				value: files,
				configurable: true,
			});
			await input(wrapper).trigger('change');
		};

		const modal = (wrapper: ReturnType<typeof setupAttach>) =>
			wrapper.findComponent(AttachFilesModal);

		const attachButton = async (wrapper: ReturnType<typeof setupAttach>) => {
			// ui-sdk loads wt-context-menu (and its popover) lazily
			await vi.waitFor(() => {
				expect(wrapper.find('[data-test="chat-attach-button"]').exists()).toBe(
					true,
				);
			});
			return wrapper.find('[data-test="chat-attach-button"]');
		};

		const openMenu = async (wrapper: ReturnType<typeof setupAttach>) => {
			await (await attachButton(wrapper)).trigger('click');
			await flushPromises();
		};

		const sendFromModal = async (wrapper: ReturnType<typeof setupAttach>) => {
			await wrapper.find('[data-test="chat-attach-send"]').trigger('click');
			await flushPromises();
		};

		it('paperclip opens the menu', async () => {
			const wrapper = setupAttach({
				onAttach: vi.fn(),
			});
			expect(
				wrapper.find('[data-test="chat-attach-menu-media"]').exists(),
			).toBe(false);
			await openMenu(wrapper);
			expect(wrapper.find('[data-test="chat-attach-menu-media"]').text()).toBe(
				'Photo/video',
			);
			expect(wrapper.find('[data-test="chat-attach-menu-files"]').text()).toBe(
				'File',
			);
		});

		it('photo/video sets accept to image/*,video/*, file sets none', async () => {
			const wrapper = setupAttach({
				onAttach: vi.fn(),
			});
			const click = vi.spyOn(input(wrapper).element, 'click');

			await openMenu(wrapper);
			await wrapper
				.find('[data-test="chat-attach-menu-media"]')
				.trigger('click');
			await flushPromises();
			expect(input(wrapper).attributes('accept')).toBe('image/*,video/*');
			expect(input(wrapper).attributes('multiple')).toBeDefined();
			expect(click).toHaveBeenCalledTimes(1);

			await openMenu(wrapper);
			await wrapper
				.find('[data-test="chat-attach-menu-files"]')
				.trigger('click');
			await flushPromises();
			expect(input(wrapper).attributes('accept')).toBeUndefined();
			expect(click).toHaveBeenCalledTimes(2);
		});

		it('picked files open the modal with the draft as caption', async () => {
			const wrapper = setupAttach({
				onAttach: vi.fn(),
			});
			await type(wrapper, 'see attached');
			await openMenu(wrapper);
			await wrapper
				.find('[data-test="chat-attach-menu-media"]')
				.trigger('click');
			await flushPromises();
			const file = makeFile();
			await pick(wrapper, [
				file,
			]);

			expect(modal(wrapper).props()).toEqual({
				kind: 'media',
				files: [
					file,
				],
				caption: 'see attached',
				submitOnEnter: true,
			});
			expect(
				(
					wrapper.find('[data-test="chat-attach-caption"] textarea')
						.element as HTMLTextAreaElement
				).value,
			).toBe('see attached');
		});

		// Review Focus #2
		it('cancelled picker opens no modal', async () => {
			const wrapper = setupAttach({
				onAttach: vi.fn(),
			});
			await pick(wrapper, []);
			expect(modal(wrapper).exists()).toBe(false);
		});

		// Review Focus #2
		it('picking the same file twice opens the modal twice', async () => {
			const onAttach = vi.fn().mockResolvedValue(undefined);
			const wrapper = setupAttach({
				onAttach,
			});
			const file = makeFile();

			await pick(wrapper, [
				file,
			]);
			// the input is reset, so the browser fires change for the same file
			expect(input(wrapper).element.value).toBe('');
			expect(modal(wrapper).exists()).toBe(true);
			await sendFromModal(wrapper);
			expect(modal(wrapper).exists()).toBe(false);

			await pick(wrapper, [
				file,
			]);
			expect(modal(wrapper).exists()).toBe(true);
			await sendFromModal(wrapper);
			expect(onAttach).toHaveBeenCalledTimes(2);
		});

		it('send calls onAttach with files and caption and clears the draft', async () => {
			const onAttach = vi.fn().mockResolvedValue(undefined);
			const onUpdateDraft = vi.fn();
			const wrapper = setupAttach({
				onAttach,
				draft: 'hello',
				'onUpdate:draft': onUpdateDraft,
			});
			const file = makeFile();
			await pick(wrapper, [
				file,
			]);
			await sendFromModal(wrapper);

			expect(onAttach).toHaveBeenCalledWith({
				files: [
					file,
				],
				caption: 'hello',
			});
			expect(onUpdateDraft).toHaveBeenCalledWith('');
			expect(modal(wrapper).exists()).toBe(false);
			// back in the field, to type on while the files go out
			expect(document.activeElement).toBe(wrapper.find('textarea').element);
		});

		it('cancel keeps the draft', async () => {
			const onAttach = vi.fn();
			const wrapper = setupAttach({
				onAttach,
			});
			await type(wrapper, 'half-written');
			await pick(wrapper, [
				makeFile(),
			]);
			await wrapper.find('[data-test="chat-attach-cancel"]').trigger('click');

			expect(modal(wrapper).exists()).toBe(false);
			expect(onAttach).not.toHaveBeenCalled();
			expect(wrapper.find('textarea').element.value).toBe('half-written');
		});

		// Review Focus #1: closing drops the modal, and its previews with it
		it('revokes the previews when the modal closes', async () => {
			const wrapper = setupAttach({
				onAttach: vi.fn(),
			});
			await pick(wrapper, [
				makeFile(),
			]);
			await wrapper.find('[data-test="chat-attach-cancel"]').trigger('click');
			expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test/1');
		});

		const attachPending = async ({
			onSend = vi.fn().mockResolvedValue(undefined),
			slots,
		}: {
			onSend?: ReturnType<typeof vi.fn>;
			slots?: Record<string, string>;
		} = {}) => {
			const pending = deferred();
			const wrapper = setupAttach(
				{
					onAttach: vi.fn(() => pending.promise),
					onSend,
				},
				slots
					? {
							slots,
						}
					: {},
			);
			await pick(wrapper, [
				makeFile(),
			]);
			await sendFromModal(wrapper);
			return {
				wrapper,
				pending,
				onSend,
			};
		};

		it('while attaching the field stays editable and the paperclip is disabled', async () => {
			const { wrapper, pending } = await attachPending();

			const field = wrapper.find('textarea');
			expect(field.element.disabled).toBe(false);
			await type(wrapper, 'typed meanwhile');
			expect(field.element.value).toBe('typed meanwhile');
			expect(
				(await attachButton(wrapper)).attributes('disabled'),
			).toBeDefined();

			pending.resolve();
			await flushPromises();
			expect(
				(await attachButton(wrapper)).attributes('disabled'),
			).toBeUndefined();
		});

		it.each([
			[
				'Enter',
				pressEnter,
			],
			[
				'Send',
				(wrapper: ReturnType<typeof setupAttach>) =>
					wrapper.find('.chat-composer__send').trigger('click'),
			],
		])('%s while attaching sends the draft once the files are out', async (_key, press) => {
			const { wrapper, pending, onSend } = await attachPending();
			await type(wrapper, 'typed meanwhile');

			await press(wrapper);
			await flushPromises();
			expect(onSend).not.toHaveBeenCalled();
			expect(wrapper.find('textarea').element.value).toBe('typed meanwhile');

			pending.resolve();
			await flushPromises();
			expect(onSend).toHaveBeenCalledTimes(1);
			expect(onSend).toHaveBeenCalledWith('typed meanwhile');
			expect(wrapper.find('textarea').element.value).toBe('');
		});

		const sendButton = (wrapper: ReturnType<typeof setupAttach>) =>
			wrapper.findComponent('.chat-composer__send');

		it('sends nothing queued once the draft was edited, and leaves it for a manual send', async () => {
			const { wrapper, pending, onSend } = await attachPending();
			await type(wrapper, 'first');
			await pressEnter(wrapper);
			expect(sendButton(wrapper).props('loading')).toBe(true);

			await type(wrapper, 'first, half-typ');
			expect(sendButton(wrapper).props('loading')).toBe(false);
			pending.resolve();
			await flushPromises();
			expect(onSend).not.toHaveBeenCalled();
			expect(wrapper.find('textarea').element.value).toBe('first, half-typ');
			expect(wrapper.find('textarea').element.disabled).toBe(false);

			await pressEnter(wrapper);
			await flushPromises();
			expect(onSend).toHaveBeenCalledWith('first, half-typ');
		});

		it('sends nothing queued once a quick reply changed the draft', async () => {
			const { wrapper, pending, onSend } = await attachPending({
				slots: {
					actions: `<template #actions="{ insertText }"><button class="quick-reply" @click="insertText(' Thanks!')" /></template>`,
				},
			});
			await type(wrapper, 'Hello');
			await pressEnter(wrapper);
			await wrapper.find('.quick-reply').trigger('click');
			pending.resolve();
			await flushPromises();
			expect(onSend).not.toHaveBeenCalled();
			expect(wrapper.find('textarea').element.value).toContain('Thanks!');
		});

		it('leaves the focus where the operator is when the queued draft goes', async () => {
			const { wrapper, pending, onSend } = await attachPending();
			await type(wrapper, 'see the file');
			await pressEnter(wrapper);
			const elsewhere = document.createElement('input');
			document.body.append(elsewhere);
			elsewhere.focus();

			pending.resolve();
			await flushPromises();
			expect(onSend).toHaveBeenCalledWith('see the file');
			expect(document.activeElement).toBe(elsewhere);
			elsewhere.remove();
		});

		it('keeps the focus in the field when it was there as the queued draft goes', async () => {
			const { wrapper, pending, onSend } = await attachPending();
			await type(wrapper, 'see the file');
			await pressEnter(wrapper);
			wrapper.find('textarea').element.focus();

			pending.resolve();
			await flushPromises();
			expect(onSend).toHaveBeenCalledWith('see the file');
			expect(document.activeElement).toBe(wrapper.find('textarea').element);
		});

		it('a composer unmounted while attaching does not send the queued draft', async () => {
			const { wrapper, pending, onSend } = await attachPending();
			await type(wrapper, 'left behind');
			await pressEnter(wrapper);
			wrapper.unmount();
			mounted = null;
			pending.resolve();
			await flushPromises();
			expect(onSend).not.toHaveBeenCalled();
		});

		it('a rejected onAttach releases the lock, keeps a queued draft unsent and passes the error on', async () => {
			const pending = deferred();
			const errorHandler = vi.fn();
			const onSend = vi.fn();
			const wrapper = setupAttach(
				{
					onAttach: vi.fn(() => pending.promise),
					onSend,
				},
				{
					global: {
						stubs: {
							teleport: true,
						},
						config: {
							errorHandler,
						},
					},
				},
			);
			await pick(wrapper, [
				makeFile(),
			]);
			await sendFromModal(wrapper);
			expect(
				(await attachButton(wrapper)).attributes('disabled'),
			).toBeDefined();
			await type(wrapper, 'about the file');
			await pressEnter(wrapper);

			const error = new Error('upload failed');
			pending.reject(error);
			await flushPromises();
			expect(
				(await attachButton(wrapper)).attributes('disabled'),
			).toBeUndefined();
			expect(onSend).not.toHaveBeenCalled();
			expect(wrapper.find('textarea').element.value).toBe('about the file');
			expect(errorHandler).toHaveBeenCalledWith(
				error,
				expect.anything(),
				expect.anything(),
			);
		});

		// Review Focus #1
		it('unmount during a pending attach does not throw', async () => {
			const pending = deferred();
			const errorHandler = vi.fn();
			const wrapper = setupAttach(
				{
					onAttach: vi.fn(() => pending.promise),
				},
				{
					global: {
						stubs: {
							teleport: true,
						},
						config: {
							errorHandler,
						},
					},
				},
			);
			await pick(wrapper, [
				makeFile(),
			]);
			await sendFromModal(wrapper);
			wrapper.unmount();
			mounted = null;

			pending.resolve();
			await flushPromises();
			expect(errorHandler).not.toHaveBeenCalled();
		});

		// Review Focus #1
		it('unmount with the modal open revokes its previews', async () => {
			const wrapper = setupAttach({
				onAttach: vi.fn(),
			});
			await pick(wrapper, [
				makeFile(),
				makeFile('b.jpg', 'image/jpeg'),
			]);
			wrapper.unmount();
			mounted = null;
			expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2);
		});

		it('does not send the draft from the field behind the open modal', async () => {
			const onSend = vi.fn().mockResolvedValue(undefined);
			const wrapper = setupAttach({
				onAttach: vi.fn(),
				onSend,
			});
			await type(wrapper, 'see attached');
			await pick(wrapper, [
				makeFile(),
			]);
			await pressEnter(wrapper);
			await flushPromises();
			expect(onSend).not.toHaveBeenCalled();
		});

		it('tells slot content an attach is pending', async () => {
			const pending = deferred();
			const wrapper = setupAttach(
				{
					onAttach: vi.fn(() => pending.promise),
				},
				{
					global: {
						stubs: {
							teleport: true,
						},
					},
					slots: {
						actions: `<template #actions="{ attaching, disabled }"><span class="slot-state">{{ attaching }}/{{ disabled }}</span></template>`,
					},
				},
			);
			expect(wrapper.find('.slot-state').text()).toBe('false/false');
			await pick(wrapper, [
				makeFile(),
			]);
			await sendFromModal(wrapper);
			expect(wrapper.find('.slot-state').text()).toBe('true/false');
			pending.resolve();
			await flushPromises();
			expect(wrapper.find('.slot-state').text()).toBe('false/false');
		});

		it('passes submitOnEnter on to the modal', async () => {
			const wrapper = setupAttach({
				onAttach: vi.fn(),
				submitOnEnter: false,
			});
			await pick(wrapper, [
				makeFile(),
			]);
			expect(modal(wrapper).props('submitOnEnter')).toBe(false);
		});

		it('sends once however many times the modal asks', async () => {
			const onAttach = vi.fn().mockResolvedValue(undefined);
			const wrapper = setupAttach({
				onAttach,
			});
			await pick(wrapper, [
				makeFile(),
			]);
			const payload = {
				files: [
					makeFile(),
				],
				caption: '',
			};
			// both before the re-render that drops the modal
			modal(wrapper).vm.$emit('send', payload);
			modal(wrapper).vm.$emit('send', payload);
			await flushPromises();
			expect(onAttach).toHaveBeenCalledTimes(1);
		});

		it('opens no modal without an onAttach', async () => {
			const wrapper = setupAttach();
			await pick(wrapper, [
				makeFile(),
			]);
			expect(modal(wrapper).exists()).toBe(false);
		});
	});
});
