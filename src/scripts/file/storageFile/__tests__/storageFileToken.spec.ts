import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getStorageFileUrl } from '../getStorageFileUrl';
import { openStorageFileInNewTab } from '../openStorageFileInNewTab';
import { saveUrlAsFile } from '../saveUrlAsFile';
import { createUniqueNameResolver, toZipEntryName } from '../zipEntryName';

describe('storage file helpers', () => {
	beforeEach(() => {
		localStorage.setItem('access-token', 'a&b');
		vi.spyOn(window, 'open').mockReturnValue(null);
		vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
		vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
	});

	afterEach(() => {
		localStorage.clear();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('encodes the id and the token', () => {
		expect(
			getStorageFileUrl({
				id: '1/2',
			}),
		).toContain('/storage/file/1%2F2/download?access_token=a%26b');
	});

	it('does not append a source that carries more parameters', () => {
		const url = getStorageFileUrl({
			id: '1',
			type: 'x; source=chat&access_token=other',
		});

		expect(url.match(/access_token/g)).toHaveLength(1);
		expect(url).not.toContain('source=');
	});

	it('appends a plain source', () => {
		expect(
			getStorageFileUrl({
				id: '1',
				type: 'x; source=chat',
			}),
		).toMatch(/&source=chat$/);
	});

	it('builds no url without a token', () => {
		localStorage.clear();

		expect(
			getStorageFileUrl({
				id: '1',
			}),
		).toBe('');
	});

	it('sends the token in a header when it builds the url itself', async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: false,
		});
		vi.stubGlobal('fetch', fetchMock);
		vi.spyOn(console, 'error').mockImplementation(() => {});

		await openStorageFileInNewTab({
			id: '7',
		});

		const [url, options] = fetchMock.mock.calls[0];
		expect(url).not.toContain('access_token');
		expect(options.headers['X-Webitel-Access']).toBe('a&b');
	});

	it.each([
		[
			'opening',
			(url: string) =>
				openStorageFileInNewTab({
					url,
				}),
		],
		[
			'saving',
			(url: string) => saveUrlAsFile(url, 'fallback'),
		],
	])('moves the token from the url to a header when %s', async (_, request) => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: false,
		});
		vi.stubGlobal('fetch', fetchMock);
		vi.spyOn(console, 'error').mockImplementation(() => {});

		await request('/api/x?access_token=t&fetch_thumbnail=false');

		const [url, options] = fetchMock.mock.calls[0];
		expect(url).toMatch(/\/api\/x\?fetch_thumbnail=false$/);
		expect(options.headers['X-Webitel-Access']).toBe('t');
	});

	it('keeps a url without a token as it is', async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: false,
		});
		vi.stubGlobal('fetch', fetchMock);
		vi.spyOn(console, 'error').mockImplementation(() => {});

		await saveUrlAsFile('/api/x?uuid=1', 'fallback');

		expect(fetchMock).toHaveBeenCalledWith('/api/x?uuid=1', undefined);
	});

	it('saves a fetched file under the name the server gives', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({
				ok: true,
				headers: new Headers({
					'content-disposition': 'attachment; filename="call.mp3"',
				}),
				blob: () => Promise.resolve(new Blob()),
			}),
		);
		let download = '';
		vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
			this: HTMLAnchorElement,
		) {
			download = this.download;
		});

		await saveUrlAsFile('/api/x?access_token=t', 'fallback');

		expect(download).toBe('call.mp3');
	});

	it.each([
		[
			'../../report.txt',
			'report.txt',
		],
		[
			'..\\report.txt',
			'report.txt',
		],
		[
			'..',
			'9',
		],
		[
			'',
			'9',
		],
	])('turns %s into the zip entry %s', (name, expected) => {
		expect(toZipEntryName(name, '9')).toBe(expected);
	});

	it('numbers repeated zip entry names', () => {
		const toUniqueName = createUniqueNameResolver();

		expect(
			[
				'a.txt',
				'a.txt',
				'a.txt',
			].map(toUniqueName),
		).toEqual([
			'a.txt',
			'a (1).txt',
			'a (2).txt',
		]);
	});
});
