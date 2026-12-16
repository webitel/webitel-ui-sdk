import { describe, expect, it } from 'vitest';

import {
	classifyAttachments,
	classifyUnsentAttachments,
	collectGalleryImages,
	getFileIconName,
	getImageGridLayout,
	getMimeExtension,
} from '../attachments';
import { message } from './fixtures';

describe('classifyAttachments', () => {
	it('splits images, audio/video and other files', () => {
		const result = classifyAttachments(
			message({
				images: [
					{
						id: 'i1',
						url: 'https://x/1.png',
						mime: 'image/png',
					},
				],
				documents: [
					{
						id: 'd1',
						url: 'https://x/a.mp3',
						mime: 'audio/mpeg',
						name: 'a.mp3',
					},
					{
						id: 'd2',
						url: 'https://x/v.mp4',
						mime: 'video/mp4',
						name: 'v.mp4',
					},
					{
						id: 'd3',
						url: 'https://x/r.pdf',
						mime: 'application/pdf',
						name: 'r.pdf',
						size: '2048',
					},
				],
			}),
		);
		expect(result.images.map((i) => i.key)).toEqual([
			'i1',
		]);
		expect(result.media.map((m) => m.kind)).toEqual([
			'audio',
			'video',
		]);
		expect(result.files).toEqual([
			{
				key: 'd3',
				name: 'r.pdf',
				size: '2048',
				mime: 'application/pdf',
				url: 'https://x/r.pdf',
			},
		]);
	});

	it('sends HEIC images to file cards', () => {
		const result = classifyAttachments(
			message({
				images: [
					{
						id: 'i1',
						url: 'https://x/1.heic',
						mime: 'image/heic',
					},
				],
			}),
		);
		expect(result.images).toEqual([]);
		expect(result.files.map((f) => f.key)).toEqual([
			'i1',
		]);
	});
});

describe('classifyAttachments — HEIF', () => {
	it('sends HEIF images to file cards too', () => {
		const result = classifyAttachments(
			message({
				images: [
					{
						id: 'i1',
						url: 'https://x/1.heif',
						mime: 'image/heif',
					},
				],
			}),
		);
		expect(result.images).toEqual([]);
		expect(result.files.map((f) => f.key)).toEqual([
			'i1',
		]);
	});
});

describe('classifyAttachments — file card names for undrawable images', () => {
	const name = (url: string | undefined, mime = 'image/heic') =>
		classifyAttachments(
			message({
				images: [
					{
						id: 'i1',
						url,
						mime,
					},
				],
			}),
		).files[0]?.name;

	it('takes the file name from the URL when it has one', () => {
		expect(name('https://x/storage/IMG_0042.HEIC?sig=abc')).toBe(
			'IMG_0042.HEIC',
		);
		expect(name('https://x/files/my%20photo.heif', 'image/heif')).toBe(
			'my photo.heif',
		);
	});

	// signed storage links often end in an id or an action, not a name
	it('falls back to image.<subtype> when the URL has no file name', () => {
		expect(name('https://x/api/storage/file/123/download?sig=abc')).toBe(
			'image.heic',
		);
		expect(name(undefined, 'image/heif')).toBe('image.heif');
	});
});

describe('collectGalleryImages', () => {
	it('collects drawable images across messages in order, skipping deleted ones', () => {
		const images = collectGalleryImages([
			message({
				images: [
					{
						id: 'a',
						url: 'https://x/a.png',
					},
					{
						id: 'b',
						url: 'https://x/b.heic',
						mime: 'image/heic',
					},
				],
			}),
			message({
				deleted: true,
				images: [
					{
						id: 'c',
						url: 'https://x/c.png',
					},
				],
			}),
			message({
				images: [
					{
						id: 'd',
						url: 'https://x/d.png',
					},
				],
			}),
		]);
		expect(images.map((i) => i.key)).toEqual([
			'a',
			'd',
		]);
	});
});

describe('attachment url allow-list', () => {
	const UNSAFE_URL = 'javascript:alert(1)';

	const unsafeImage = () =>
		message({
			images: [
				{
					id: 'i1',
					url: UNSAFE_URL,
					mime: 'image/png',
				},
			],
		});

	it('keeps an image with an unsafe url out of the gallery', () => {
		const msg = unsafeImage();

		expect(classifyAttachments(msg).images).toEqual([]);
		expect(
			collectGalleryImages([
				msg,
			]),
		).toEqual([]);
	});

	it('shows an image with an unsafe url as a file card with no url', () => {
		const result = classifyAttachments(unsafeImage());

		expect(result.files).toHaveLength(1);
		expect(result.files[0].url).toBeUndefined();
	});

	it('never selects a player for an unsafe url', () => {
		const result = classifyAttachments(
			message({
				documents: [
					{
						id: 'd1',
						url: UNSAFE_URL,
						mime: 'audio/mpeg',
						name: 'a.mp3',
					},
				],
			}),
		);

		expect(result.media).toEqual([]);
		expect(result.files).toHaveLength(1);
		expect(result.files[0].url).toBeUndefined();
		// the card still names the attachment
		expect(result.files[0].name).toBe('a.mp3');
	});

	it('still renders an image with a safe url', () => {
		const result = classifyAttachments(
			message({
				images: [
					{
						id: 'i1',
						url: '/api/storage/file/1/download',
						mime: 'image/png',
					},
				],
			}),
		);

		expect(result.images).toHaveLength(1);
		expect(result.files).toEqual([]);
	});
});

describe('classifyUnsentAttachments', () => {
	it('makes images tiles and other documents file cards, with no links', () => {
		const result = classifyUnsentAttachments(
			message({
				id: 'm1',
				images: [
					{
						url: 'blob:https://app.test/1',
						mime: 'image/png',
					},
				],
				documents: [
					{
						id: 'd1',
						url: 'https://example.test/a.mp3',
						mime: 'audio/mpeg',
						name: 'a.mp3',
						size: 10,
					},
				],
			}),
		);
		expect(result.images).toEqual([
			{
				key: 'm1-image-0',
				image: {
					url: 'blob:https://app.test/1',
					mime: 'image/png',
				},
				isGif: false,
			},
		]);
		expect(result.media).toEqual([]);
		expect(result.files).toEqual([
			{
				key: 'd1',
				name: 'a.mp3',
				size: 10,
				mime: 'audio/mpeg',
			},
		]);
	});
});

describe('collectGalleryImages of a failed message', () => {
	// the server marks anyone's message failed; only the operator's own draws
	// as a tile, so a bot's failed image must still open
	it('keeps the drawable images of a failed message', () => {
		const image = {
			id: 'img-failed',
			url: 'https://example.test/a.png',
			mime: 'image/png',
		};
		expect(
			collectGalleryImages([
				message({
					status: 'failed',
					images: [
						image,
					],
				}),
			]),
		).toEqual([
			{
				key: 'img-failed',
				src: 'https://example.test/a.png',
			},
		]);
	});
});

// SDK ADR 5: every image goes out as a document, so a document with an
// image MIME is drawn as an image
describe('classifyAttachments — image documents', () => {
	it('image-mime document renders as image', () => {
		const result = classifyAttachments(
			message({
				images: [
					{
						id: 'i1',
						url: 'https://x/1.png',
						mime: 'image/png',
					},
				],
				documents: [
					{
						id: 'd1',
						url: 'https://x/photo.jpg',
						mime: 'image/jpeg',
						name: 'photo.jpg',
						size: 10,
					},
				],
			}),
		);
		expect(result.images.map((cell) => cell.key)).toEqual([
			'i1',
			'd1',
		]);
		expect(result.images[1].image).toEqual({
			id: 'd1',
			url: 'https://x/photo.jpg',
			mime: 'image/jpeg',
			name: 'photo.jpg',
		});
		expect(result.files).toEqual([]);
	});

	it('heic document stays a file card', () => {
		const result = classifyAttachments(
			message({
				documents: [
					{
						id: 'd1',
						url: 'https://x/photo.heic',
						mime: 'image/heic',
						name: 'photo.heic',
					},
				],
			}),
		);
		expect(result.images).toEqual([]);
		expect(result.files.map((file) => file.key)).toEqual([
			'd1',
		]);
	});

	// Review Focus #4
	it('image document with unsafe url stays a file card and is not in the gallery', () => {
		const unsafe = message({
			documents: [
				{
					id: 'd1',
					url: 'javascript:alert(1)',
					mime: 'image/png',
					name: 'a.png',
				},
				{
					id: 'd2',
					mime: 'image/png',
					name: 'b.png',
				},
			],
		});
		const result = classifyAttachments(unsafe);

		expect(result.images).toEqual([]);
		expect(result.files.map((file) => file.key)).toEqual([
			'd1',
			'd2',
		]);
		expect(result.files[0].url).toBeUndefined();
		expect(
			collectGalleryImages([
				unsafe,
			]),
		).toEqual([]);
	});

	it('blob url counts as safe', () => {
		const result = classifyAttachments(
			message({
				status: 'sending',
				images: [
					{
						url: 'blob:https://app.test/1',
						mime: 'image/png',
					},
				],
				documents: [
					{
						url: 'blob:https://app.test/2',
						mime: 'image/png',
						name: 'b.png',
					},
				],
			}),
		);
		expect(result.images).toHaveLength(2);
		expect(result.files).toEqual([]);
	});

	it('gif is flagged', () => {
		const result = classifyAttachments(
			message({
				images: [
					{
						id: 'i1',
						url: 'https://x/1.png',
						mime: 'image/png',
					},
				],
				documents: [
					{
						id: 'd1',
						url: 'https://x/fun.gif',
						mime: 'image/GIF',
						name: 'fun.gif',
					},
				],
			}),
		);
		expect(result.images.map((cell) => cell.isGif)).toEqual([
			false,
			true,
		]);
	});

	it('collects image documents into the gallery after the message images', () => {
		const images = collectGalleryImages([
			message({
				images: [
					{
						id: 'i1',
						url: 'https://x/1.png',
					},
				],
				documents: [
					{
						id: 'd1',
						url: 'https://x/2.jpg',
						mime: 'image/jpeg',
					},
					{
						id: 'd2',
						url: 'https://x/r.pdf',
						mime: 'application/pdf',
					},
				],
			}),
		]);
		expect(images).toEqual([
			{
				key: 'i1',
				src: 'https://x/1.png',
			},
			{
				key: 'd1',
				src: 'https://x/2.jpg',
			},
		]);
	});

	// a pending upload's blob url is revoked once the server message replaces it
	it('leaves a message still sending out of the gallery', () => {
		expect(
			collectGalleryImages([
				message({
					status: 'sending',
					images: [
						{
							url: 'blob:https://app.test/1',
							mime: 'image/png',
						},
					],
				}),
			]),
		).toEqual([]);
	});
});

describe('classifyAttachments — a message still sending', () => {
	it('shows audio and video as file cards until they are sent', () => {
		const result = classifyAttachments(
			message({
				status: 'sending',
				documents: [
					{
						id: 'd1',
						url: 'blob:https://app.test/1',
						mime: 'video/mp4',
						name: 'v.mp4',
						size: 10,
					},
					{
						id: 'd2',
						url: 'blob:https://app.test/2',
						mime: 'audio/mpeg',
						name: 'a.mp3',
					},
				],
			}),
		);
		expect(result.media).toEqual([]);
		expect(result.files.map((file) => file.name)).toEqual([
			'v.mp4',
			'a.mp3',
		]);
	});
});

describe('classifyUnsentAttachments — image documents', () => {
	it('draws image documents as not-sent tiles, HEIC aside', () => {
		const result = classifyUnsentAttachments(
			message({
				status: 'failed',
				documents: [
					{
						id: 'd1',
						url: 'blob:https://app.test/1',
						mime: 'image/png',
						name: 'a.png',
					},
					{
						id: 'd2',
						url: 'blob:https://app.test/2',
						mime: 'image/heic',
						name: 'b.heic',
					},
				],
			}),
		);
		expect(result.images.map((cell) => cell.key)).toEqual([
			'd1',
		]);
		expect(result.files.map((file) => file.key)).toEqual([
			'd2',
		]);
	});
});

describe('getImageGridLayout', () => {
	it.each([
		{
			count: 1,
			layout: {
				variant: 'single',
				visibleCount: 1,
				hiddenCount: 0,
			},
		},
		{
			count: 2,
			layout: {
				variant: 'pair',
				visibleCount: 2,
				hiddenCount: 0,
			},
		},
		{
			count: 3,
			layout: {
				variant: 'trio',
				visibleCount: 3,
				hiddenCount: 0,
			},
		},
		{
			count: 7,
			layout: {
				variant: 'trio',
				visibleCount: 3,
				hiddenCount: 4,
			},
		},
	])('lays out $count images as $layout.variant', ({ count, layout }) => {
		expect(
			getImageGridLayout({
				count,
			}),
		).toEqual(layout);
	});
});

describe('getFileIconName', () => {
	it.each([
		{
			name: 'report.pdf',
			mime: 'application/pdf',
			icon: 'docs',
		},
		{
			name: 'photos.zip',
			mime: 'application/zip',
			icon: 'table',
		},
		{
			name: 'budget.xlsx',
			mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			icon: 'table',
		},
		{
			name: 'data.xyz',
			mime: 'application/octet-stream',
			icon: 'preview-tag-application',
		},
	])('picks the icon of $name', ({ name, mime, icon }) => {
		expect(
			getFileIconName({
				name,
				mime,
			}),
		).toBe(icon);
	});

	it('falls back to the MIME when the name has no extension', () => {
		expect(
			getFileIconName({
				name: 'scan',
				mime: 'application/pdf',
			}),
		).toBe('docs');
		expect(
			getFileIconName({
				name: 'clip',
				mime: 'video/mp4',
			}),
		).toBe('preview-tag-video');
	});
});

describe('review fixes', () => {
	it('leaves a sent message still holding its local preview out of the gallery', () => {
		expect(
			collectGalleryImages([
				message({
					status: 'sent',
					images: [
						{
							url: 'blob:https://app.test/1',
							mime: 'image/png',
						},
					],
				}),
			]),
		).toEqual([]);
	});

	it('gives a csv with no extension the table icon', () => {
		expect(
			getFileIconName({
				name: 'export',
				mime: 'text/csv',
			}),
		).toBe('table');
	});

	it('names the card of an undrawable image by its own name first', () => {
		const result = classifyAttachments(
			message({
				images: [
					{
						name: 'holiday.heic',
						url: 'blob:https://app.test/1',
						mime: 'image/heic',
					},
				],
			}),
		);
		expect(result.files[0].name).toBe('holiday.heic');
	});
});

describe('second review fixes', () => {
	// the same as while sending, so a failed send does not turn a card into a tile
	it('keeps an unsent HEIC image a named file card', () => {
		const result = classifyUnsentAttachments(
			message({
				id: 'm1',
				images: [
					{
						name: 'IMG_1.heic',
						url: 'blob:https://app.test/1',
						mime: 'image/heic',
					},
				],
			}),
		);
		expect(result.images).toEqual([]);
		expect(result.files).toEqual([
			{
				key: 'm1-image-0',
				name: 'IMG_1.heic',
				mime: 'image/heic',
			},
		]);
	});

	it('names a nameless document by its url, else file.<extension>', () => {
		const result = classifyAttachments(
			message({
				documents: [
					{
						id: 'd1',
						url: 'https://x/files/report.pdf',
						mime: 'application/pdf',
					},
					{
						id: 'd2',
						url: 'https://x/api/storage/file/123/download',
						mime: 'application/pdf',
					},
					{
						id: 'd3',
						url: 'https://x/api/storage/file/124/download',
						mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					},
				],
			}),
		);
		expect(result.files.map((file) => file.name)).toEqual([
			'report.pdf',
			'file.pdf',
			'file',
		]);
	});

	it('reads a MIME subtype as an extension only when it looks like one', () => {
		expect(
			getMimeExtension({
				mime: 'application/pdf',
			}),
		).toBe('pdf');
		expect(
			getMimeExtension({
				mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			}),
		).toBe('');
		expect(getMimeExtension({})).toBe('');
	});
});
