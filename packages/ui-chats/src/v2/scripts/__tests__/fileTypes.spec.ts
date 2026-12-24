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
			icon: 'file-pdf',
		},
		{
			name: 'photo.JPEG',
			mime: 'image/jpeg',
			icon: 'file-jpg',
		},
		{
			name: 'budget.xlsx',
			mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			icon: 'file-xls',
		},
		{
			name: 'photos.zip',
			mime: 'application/zip',
			icon: 'file-any',
		},
		{
			name: 'data.xyz',
			mime: 'application/octet-stream',
			icon: 'file-any',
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
		).toBe('file-pdf');
		expect(
			getFileIconName({
				name: 'clip',
				mime: 'video/mp4',
			}),
		).toBe('file-mp4');
		expect(
			getFileIconName({
				name: 'export',
				mime: 'text/csv',
			}),
		).toBe('file-csv');
	});

	it('gives a file with neither extension nor a readable MIME the Any icon', () => {
		expect(
			getFileIconName({
				name: 'report',
				mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			}),
		).toBe('file-any');
		expect(getFileIconName({})).toBe('file-any');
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
