import { describe, expect, it, vi } from 'vitest';

import {
	type MessageInput,
	message,
} from '../../../../scripts/__tests__/fixtures';
import type { ChatDocument } from '../../../../types';
import { mountWithChats } from '../../../__tests__/mountWithChats';
import { type ChatGallery, ChatGalleryKey } from '../../gallery';
import MessageAttachments from '../message-attachments.vue';

// [Claude] stubs for the components v2 loads on demand, rendered at once
vi.mock('../../../lazyComponents', async (importOriginal) => ({
	...(await importOriginal<typeof import('../../../lazyComponents')>()),
	WtPlayer: {
		name: 'WtPlayer',
		props: [
			'src',
		],
		template: '<div class="player-stub" />',
	},
	WtVidstackPlayer: {
		name: 'WtVidstackPlayer',
		props: [
			'src',
		],
		template: '<div class="player-stub" />',
	},
}));

const setup = (document: ChatDocument) =>
	mountWithChats(MessageAttachments, {
		props: {
			message: message({
				documents: [
					document,
				],
			}),
		},
	});

describe('MessageAttachments', () => {
	it('gives the audio player a safe url with its type', () => {
		const url = 'https://example.test/a.mp3';
		const wrapper = setup({
			id: 'd1',
			url,
			mime: 'audio/mpeg',
			name: 'a.mp3',
		});

		expect(
			wrapper
				.findComponent({
					name: 'WtPlayer',
				})
				.props('src'),
		).toEqual({
			src: url,
			type: 'audio/mpeg',
		});
	});

	it('shows a stream manifest as a download link, not a player', () => {
		const url = 'https://example.test/live.m3u8';
		const wrapper = setup({
			id: 'd1',
			url,
			mime: 'audio/mpeg',
			name: 'live.m3u8',
		});

		expect(wrapper.find('.player-stub').exists()).toBe(false);
		expect(
			wrapper.find('[data-test="chat-file-card"]').attributes('href'),
		).toBe(url);
	});
});

const image = ({
	index,
	mime = 'image/png',
}: {
	index: number;
	mime?: string;
}) => ({
	id: `i${index}`,
	url: `https://example.test/${index}.png`,
	mime,
});

const images = (count: number) =>
	Array.from(
		{
			length: count,
		},
		(_, index) =>
			image({
				index: index + 1,
			}),
	);

const mountMessage = ({
	input,
	failed = false,
	gallery = {
		open: vi.fn(),
	},
}: {
	input: MessageInput;
	failed?: boolean;
	gallery?: ChatGallery;
}) =>
	mountWithChats(MessageAttachments, {
		props: {
			message: message(input),
			failed,
		},
		global: {
			provide: {
				[ChatGalleryKey as symbol]: gallery,
			},
		},
	});

describe('MessageAttachments — image grid', () => {
	it('three images use the trio layout', () => {
		const wrapper = mountMessage({
			input: {
				images: images(3),
			},
		});
		const grid = wrapper.find('[data-test="chat-image-grid"]');

		expect(grid.classes()).toContain('message-image-grid--trio');
		expect(wrapper.findAll('[data-test="chat-image-cell"]')).toHaveLength(3);
		expect(wrapper.find('[data-test="chat-image-hidden-count"]').exists()).toBe(
			false,
		);
	});

	it('draws image documents in the grid with the images', () => {
		const wrapper = mountMessage({
			input: {
				images: images(1),
				documents: [
					{
						id: 'd1',
						url: 'https://example.test/d.jpg',
						mime: 'image/jpeg',
						name: 'd.jpg',
					},
				],
			},
		});

		expect(wrapper.find('[data-test="chat-image-grid"]').classes()).toContain(
			'message-image-grid--pair',
		);
		expect(wrapper.find('[data-test="chat-file-card"]').exists()).toBe(false);
	});

	it('seven images show +4 on the last cell', () => {
		const wrapper = mountMessage({
			input: {
				images: images(7),
			},
		});
		const cells = wrapper.findAll('[data-test="chat-image-cell"]');

		expect(cells).toHaveLength(3);
		expect(cells[2].find('[data-test="chat-image-hidden-count"]').text()).toBe(
			'+4',
		);
	});

	it('sending images are blurred with a spinner per cell', () => {
		const wrapper = mountMessage({
			input: {
				status: 'sending',
				images: [
					{
						url: 'blob:https://app.test/1',
						mime: 'image/png',
					},
					{
						url: 'blob:https://app.test/2',
						mime: 'image/png',
					},
				],
			},
		});
		const cells = wrapper.findAll('[data-test="chat-image-cell"]');

		expect(cells).toHaveLength(2);
		for (const cell of cells) {
			expect(cell.classes()).toContain('message-image-grid__cell--sending');
			expect(cell.find('img').attributes('src')).toMatch(/^blob:/);
			expect(cell.find('[data-test="chat-attachment-sending"]').exists()).toBe(
				true,
			);
		}
		// nothing to open while uploading
		expect(wrapper.find('button[data-test="chat-image-cell"]').exists()).toBe(
			false,
		);
	});

	// Review Focus #5
	it('failed image with blob url shows the not-sent placeholder', () => {
		const wrapper = mountMessage({
			failed: true,
			input: {
				status: 'failed',
				documents: [
					{
						url: 'blob:https://app.test/1',
						mime: 'image/png',
						name: 'a.png',
					},
				],
			},
		});
		const cell = wrapper.find('[data-test="chat-image-cell"]');

		expect(cell.classes()).toContain('message-image-grid__cell--unsent');
		expect(cell.find('img').exists()).toBe(false);
		expect(cell.find('[data-test="chat-attachment-sending"]').exists()).toBe(
			false,
		);
		expect(wrapper.find('[data-test="chat-file-card"]').exists()).toBe(false);
	});

	it('gif cell has a GIF chip', () => {
		const wrapper = mountMessage({
			input: {
				images: [
					image({
						index: 1,
					}),
					image({
						index: 2,
						mime: 'image/gif',
					}),
				],
			},
		});
		const cells = wrapper.findAll('[data-test="chat-image-cell"]');

		expect(cells[0].text()).not.toContain('GIF');
		expect(cells[1].find('.message-image-grid__gif').text()).toBe('GIF');
	});

	it('clicking a cell opens the gallery at that image', async () => {
		const gallery = {
			open: vi.fn(),
		};
		const wrapper = mountMessage({
			gallery,
			input: {
				images: images(2),
			},
		});

		await wrapper.findAll('[data-test="chat-image-cell"]')[1].trigger('click');
		expect(gallery.open).toHaveBeenCalledWith('i2');
	});
});

describe('MessageAttachments — file cards', () => {
	const pdf = {
		id: 'd1',
		url: 'https://example.test/report.pdf',
		mime: 'application/pdf',
		name: 'report.pdf',
		size: 67584,
	};

	it('shows the name, size and extension with the extension icon', () => {
		const wrapper = mountMessage({
			input: {
				documents: [
					pdf,
				],
			},
		});
		const card = wrapper.find('[data-test="chat-file-card"]');

		expect(card.attributes('href')).toBe(pdf.url);
		expect(card.find('.message-file-card__name').text()).toBe('report.pdf');
		expect(card.find('.message-file-card__meta').text()).toMatch(/66.*• pdf$/);
		expect(
			card
				.findComponent({
					name: 'WtIcon',
				})
				.props('icon'),
		).toBe('file-pdf');
	});

	it('sending file card shows a spinner instead of the icon', () => {
		const wrapper = mountMessage({
			input: {
				status: 'sending',
				documents: [
					{
						...pdf,
						url: 'blob:https://app.test/1',
					},
				],
			},
		});
		const card = wrapper.find('[data-test="chat-file-card"]');

		expect(card.element.tagName).not.toBe('A');
		expect(card.find('[data-test="chat-attachment-sending"]').exists()).toBe(
			true,
		);
		expect(
			card
				.findComponent({
					name: 'WtIcon',
				})
				.exists(),
		).toBe(false);
	});

	it('sending video renders as a file card', () => {
		const wrapper = mountMessage({
			input: {
				status: 'sending',
				documents: [
					{
						url: 'blob:https://app.test/1',
						mime: 'video/mp4',
						name: 'clip.mp4',
					},
				],
			},
		});

		expect(wrapper.find('.player-stub').exists()).toBe(false);
		expect(
			wrapper
				.find('[data-test="chat-file-card"] .message-file-card__name')
				.text(),
		).toBe('clip.mp4');
	});

	it('orders the grid, then players, then files', () => {
		const wrapper = mountMessage({
			input: {
				images: images(1),
				documents: [
					pdf,
					{
						id: 'd2',
						url: 'https://example.test/v.mp4',
						mime: 'video/mp4',
						name: 'v.mp4',
					},
				],
			},
		});
		const order = wrapper
			.findAll(
				'[data-test="chat-image-grid"], .player-stub, [data-test="chat-file-card"]',
			)
			.map((node) => node.attributes('data-test') ?? 'player-stub');

		expect(order).toEqual([
			'chat-image-grid',
			'player-stub',
			'chat-file-card',
		]);
	});
});

describe('MessageAttachments — second review fixes', () => {
	// the SDK keeps the local preview after the send succeeds, until the
	// server's copy arrives; the gallery leaves it out, so the cell opens nothing
	it('draws a sent local preview as a cell that is not a button', () => {
		const wrapper = mountMessage({
			input: {
				status: 'sent',
				images: [
					{
						url: 'blob:https://app.test/1',
						mime: 'image/png',
					},
				],
			},
		});
		const cell = wrapper.find('[data-test="chat-image-cell"]');

		expect(cell.element.tagName).toBe('DIV');
		expect(cell.find('img').attributes('src')).toMatch(/^blob:/);
	});

	it('names an openable cell for screen readers', () => {
		const wrapper = mountMessage({
			input: {
				images: images(1),
			},
		});

		expect(
			wrapper
				.find('button[data-test="chat-image-cell"]')
				.attributes('aria-label'),
		).toBe('Open image');
	});

	it('leaves out a zero size and a MIME subtype that is no extension', () => {
		const wrapper = mountMessage({
			input: {
				documents: [
					{
						id: 'd1',
						url: 'https://example.test/api/file/1/download',
						mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
						name: 'report',
						size: '0' as unknown as number,
					},
				],
			},
		});

		expect(wrapper.find('.message-file-card__meta').exists()).toBe(false);
	});

	it('shows a file name without bidi control characters', () => {
		const wrapper = setup({
			id: 'd1',
			url: 'https://example.test/file',
			name: 'report\u202Efdp.zip',
		});

		expect(wrapper.find('.message-file-card__name').text()).toBe(
			'reportfdp.zip',
		);
	});
});
