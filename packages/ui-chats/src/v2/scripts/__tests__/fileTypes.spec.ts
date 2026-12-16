import { describe, expect, it } from 'vitest';

import {
	getFileExtension,
	getFileIconName,
	isUndrawableImage,
} from '../fileTypes';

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

describe('getFileExtension', () => {
	it('takes the extension from the name, else a MIME subtype that reads as one', () => {
		expect(
			getFileExtension({
				name: 'Report.PDF',
				mime: 'application/octet-stream',
			}),
		).toBe('pdf');
		expect(
			getFileExtension({
				name: 'scan',
				mime: 'application/pdf',
			}),
		).toBe('pdf');
		expect(
			getFileExtension({
				name: 'report',
				mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			}),
		).toBe('');
		expect(getFileExtension({})).toBe('');
	});
});

describe('getFileIconName — no extension', () => {
	it('gives a csv with no extension the table icon', () => {
		expect(
			getFileIconName({
				name: 'export',
				mime: 'text/csv',
			}),
		).toBe('table');
	});
});

describe('isUndrawableImage', () => {
	it('flags HEIC and HEIF only', () => {
		expect(
			isUndrawableImage({
				mime: 'image/heic',
			}),
		).toBe(true);
		expect(
			isUndrawableImage({
				mime: 'image/HEIF',
			}),
		).toBe(true);
		expect(
			isUndrawableImage({
				mime: 'image/png',
			}),
		).toBe(false);
		expect(isUndrawableImage({})).toBe(false);
	});
});
