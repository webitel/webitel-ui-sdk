import type { VueWrapper } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AttachKind } from '../../../../types';
import { mountWithChats } from '../../../__tests__/mountWithChats';
import AttachFilesModal from '../attach-files-modal.vue';

const makeFile = ({
	name,
	type,
	size = 1,
}: {
	name: string;
	type: string;
	size?: number;
}) =>
	new File(
		[
			'x'.repeat(size),
		],
		name,
		{
			type,
		},
	);

const { createObjectURL, revokeObjectURL } = URL;
let urlCount = 0;
let wrapper: VueWrapper | null = null;

beforeEach(() => {
	urlCount = 0;
	URL.createObjectURL = vi.fn(() => `blob:test/${++urlCount}`);
	URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
	wrapper?.unmount();
	wrapper = null;
	URL.createObjectURL = createObjectURL;
	URL.revokeObjectURL = revokeObjectURL;
});

const setup = ({
	kind,
	files,
	caption = '',
	submitOnEnter = true,
}: {
	kind: AttachKind;
	files: File[];
	caption?: string;
	submitOnEnter?: boolean;
}) => {
	wrapper = mountWithChats(AttachFilesModal, {
		props: {
			kind,
			files,
			caption,
			submitOnEnter,
		},
		attachTo: document.body,
		global: {
			stubs: {
				teleport: true,
			},
		},
	});
	return wrapper;
};

const photo = () =>
	makeFile({
		name: 'photo.png',
		type: 'image/png',
	});
const clip = () =>
	makeFile({
		name: 'clip.mp4',
		type: 'video/mp4',
	});

describe('AttachFilesModal', () => {
	it('media modal shows a grid with a duration badge for videos', async () => {
		const wrapper = setup({
			kind: 'media',
			files: [
				photo(),
				clip(),
			],
		});
		expect(wrapper.find('.attach-files-modal__grid').exists()).toBe(true);
		expect(wrapper.findAll('[data-test="chat-attach-item"]')).toHaveLength(2);
		expect(wrapper.find('img').attributes('src')).toBe('blob:test/1');
		expect(wrapper.find('video').attributes('src')).toBe('blob:test/2');
		expect(wrapper.find('[data-test="chat-attach-duration"]').exists()).toBe(
			false,
		);

		const video = wrapper.find('video');
		Object.defineProperty(video.element, 'duration', {
			value: 65,
		});
		await video.trigger('loadedmetadata');
		expect(wrapper.find('[data-test="chat-attach-duration"]').text()).toBe(
			'01:05',
		);
	});

	it.each([
		{
			kind: 'media' as const,
			placeholder: 'Caption (optional)',
		},
		{
			kind: 'files' as const,
			placeholder: 'Add a caption',
		},
	])('$kind modal asks for the caption as the design does', ({
		kind,
		placeholder,
	}) => {
		const wrapper = setup({
			kind,
			files: [
				photo(),
			],
		});
		expect(
			wrapper
				.find('[data-test="chat-attach-caption"] textarea')
				.attributes('placeholder'),
		).toBe(placeholder);
	});

	it('blurs each preview with a spinner until it loads', async () => {
		const wrapper = setup({
			kind: 'media',
			files: [
				photo(),
			],
		});
		expect(
			wrapper.find('[data-test="chat-attach-preview-loading"]').exists(),
		).toBe(true);
		expect(wrapper.find('.attach-preview--loading').exists()).toBe(true);

		await wrapper.find('img').trigger('load');
		expect(
			wrapper.find('[data-test="chat-attach-preview-loading"]').exists(),
		).toBe(false);
		expect(wrapper.find('.attach-preview--loading').exists()).toBe(false);
	});

	it('swaps a preview that fails to load for an icon', async () => {
		const wrapper = setup({
			kind: 'media',
			files: [
				photo(),
			],
		});
		await wrapper.find('img').trigger('error');
		expect(wrapper.find('img').exists()).toBe(false);
		expect(wrapper.find('.attach-preview__icon').exists()).toBe(true);
		expect(
			wrapper.find('[data-test="chat-attach-preview-loading"]').exists(),
		).toBe(false);
	});

	it('files modal lists name, size and extension', () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				makeFile({
					name: 'report.PDF',
					type: 'application/pdf',
					size: 2048,
				}),
				photo(),
			],
		});
		const rows = wrapper.findAll('[data-test="chat-attach-item"]');
		expect(rows).toHaveLength(2);
		expect(rows[0].find('.attach-files-modal__row-name').text()).toBe(
			'report.PDF',
		);
		expect(rows[0].find('.attach-files-modal__row-meta').text()).toBe(
			'2 kB • pdf',
		);
		// a pdf gets an icon, an image a thumbnail
		expect(rows[0].find('img').exists()).toBe(false);
		expect(rows[1].find('img').attributes('src')).toBe('blob:test/1');
		expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
	});

	it('shows the selected count', () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
				photo(),
				photo(),
			],
		});
		expect(wrapper.find('.attach-files-modal__label').text()).toBe(
			'Selected files (3)',
		);
	});

	it('removing a file updates the count and revokes its preview', async () => {
		const wrapper = setup({
			kind: 'media',
			files: [
				photo(),
				photo(),
			],
		});
		await wrapper.find('[data-test="chat-attach-remove"]').trigger('click');
		expect(wrapper.findAll('[data-test="chat-attach-item"]')).toHaveLength(1);
		expect(wrapper.find('.attach-files-modal__label').text()).toBe(
			'Selected files (1)',
		);
		expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test/1');
		expect(wrapper.emitted('close')).toBeUndefined();
	});

	it('removing the last file emits close', async () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
			],
		});
		await wrapper.find('[data-test="chat-attach-remove"]').trigger('click');
		expect(wrapper.emitted('close')).toHaveLength(1);
	});

	it('send emits files and the edited caption', async () => {
		const first = photo();
		const second = clip();
		const wrapper = setup({
			kind: 'media',
			files: [
				first,
				second,
			],
			caption: 'from the draft',
		});
		const field = wrapper.find('[data-test="chat-attach-caption"] textarea');
		expect((field.element as HTMLTextAreaElement).value).toBe('from the draft');

		await field.setValue('edited');
		await wrapper.find('[data-test="chat-attach-send"]').trigger('click');
		expect(wrapper.emitted('send')).toEqual([
			[
				{
					files: [
						first,
						second,
					],
					caption: 'edited',
				},
			],
		]);
	});

	it('sends no caption when it is only whitespace', async () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
			],
			caption: '  \n ',
		});
		await wrapper.find('[data-test="chat-attach-send"]').trigger('click');
		expect(wrapper.emitted('send')?.[0][0]).toMatchObject({
			caption: '',
		});
	});

	it('leaves a removed file out of the send', async () => {
		const kept = photo();
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
				kept,
			],
		});
		await wrapper.find('[data-test="chat-attach-remove"]').trigger('click');
		await wrapper.find('[data-test="chat-attach-send"]').trigger('click');
		expect(wrapper.emitted('send')?.[0][0]).toMatchObject({
			files: [
				kept,
			],
		});
	});

	it('Enter sends, Shift+Enter adds a newline, Esc closes', async () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
			],
		});
		const field = wrapper.find('[data-test="chat-attach-caption"] textarea');
		await field.trigger('keydown', {
			key: 'Enter',
			shiftKey: true,
		});
		expect(wrapper.emitted('send')).toBeUndefined();

		await field.trigger('keydown', {
			key: 'Enter',
		});
		expect(wrapper.emitted('send')).toHaveLength(1);

		document.dispatchEvent(
			new KeyboardEvent('keydown', {
				key: 'Escape',
			}),
		);
		expect(wrapper.emitted('close')).toHaveLength(1);
	});

	it('Enter is a newline when the composer does not submit on Enter', async () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
			],
			submitOnEnter: false,
		});
		await wrapper
			.find('[data-test="chat-attach-caption"] textarea')
			.trigger('keydown', {
				key: 'Enter',
			});
		expect(wrapper.emitted('send')).toBeUndefined();
	});

	it('keeps the modal open on an Esc that ends an IME composition', () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
			],
		});
		document.dispatchEvent(
			new KeyboardEvent('keydown', {
				key: 'Escape',
				isComposing: true,
			}),
		);
		expect(wrapper.emitted('close')).toBeUndefined();
	});

	it('shows an empty file as 0 B', () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				new File([], 'empty.txt', {
					type: 'text/plain',
				}),
			],
		});
		expect(wrapper.find('.attach-files-modal__row-meta').text()).toBe(
			'0 B • txt',
		);
	});

	it('keeps the Esc that closes it from the app behind', () => {
		const appEsc = vi.fn();
		window.addEventListener('keydown', appEsc);
		setup({
			kind: 'files',
			files: [
				photo(),
			],
		});
		document.dispatchEvent(
			new KeyboardEvent('keydown', {
				key: 'Escape',
				bubbles: true,
			}),
		);
		window.removeEventListener('keydown', appEsc);
		expect(appEsc).not.toHaveBeenCalled();
	});

	it('stops blurring a video that never reports its metadata', async () => {
		vi.useFakeTimers();
		try {
			const wrapper = setup({
				kind: 'media',
				files: [
					clip(),
				],
			});
			expect(wrapper.find('.attach-preview--loading').exists()).toBe(true);
			await vi.advanceTimersByTimeAsync(5000);
			expect(wrapper.find('.attach-preview--loading').exists()).toBe(false);
			expect(wrapper.find('video').exists()).toBe(true);
		} finally {
			vi.useRealTimers();
		}
	});

	it('cancel and the X close without sending', async () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
			],
		});
		await wrapper.find('[data-test="chat-attach-cancel"]').trigger('click');
		await wrapper.find('.wt-popup__close-btn').trigger('click');
		expect(wrapper.emitted('close')).toHaveLength(2);
		expect(wrapper.emitted('send')).toBeUndefined();
	});

	it('puts the focus in the caption, after the pre-filled draft', () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
			],
			caption: 'Hello',
		});
		const field = wrapper.find('[data-test="chat-attach-caption"] textarea')
			.element as HTMLTextAreaElement;
		expect(document.activeElement).toBe(field);
		expect(field.selectionStart).toBe(5);
	});

	// Review Focus #1: the modal goes on close and when the chat is switched
	it('preview urls are revoked on unmount', () => {
		const wrapper = setup({
			kind: 'media',
			files: [
				photo(),
				clip(),
				makeFile({
					name: 'notes.txt',
					type: 'text/plain',
				}),
			],
		});
		wrapper.unmount();
		expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2);
		expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test/1');
		expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test/2');
	});

	it('stops listening for Esc once unmounted', () => {
		const wrapper = setup({
			kind: 'files',
			files: [
				photo(),
			],
		});
		wrapper.unmount();
		document.dispatchEvent(
			new KeyboardEvent('keydown', {
				key: 'Escape',
			}),
		);
		expect(wrapper.emitted('close')).toBeUndefined();
	});
});
