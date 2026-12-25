import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { downloadFilesAsZip } from '../downloadFilesAsZip';

vi.mock('file-saver-es', () => ({
	saveAs: vi.fn(),
}));

const filesToDownload = [
	{
		id: '1',
		name: 'a.txt',
	},
];

describe('downloadFilesAsZip', () => {
	const fetchMock = vi.fn();

	beforeEach(() => {
		fetchMock.mockReset().mockResolvedValue({
			ok: true,
			blob: () => Promise.resolve(new Blob()),
		});
		vi.stubGlobal('fetch', fetchMock);
	});

	afterEach(() => {
		localStorage.clear();
		vi.unstubAllGlobals();
	});

	const sentToken = () =>
		fetchMock.mock.calls[0][1].headers['X-Webitel-Access'];

	it('takes the stored token when none is passed', async () => {
		localStorage.setItem('access-token', 'stored');

		await downloadFilesAsZip({
			filesToDownload,
			apiUrl: '/api',
		});

		expect(sentToken()).toBe('stored');
	});

	it('prefers the passed token', async () => {
		localStorage.setItem('access-token', 'stored');

		await downloadFilesAsZip({
			filesToDownload,
			apiUrl: '/api',
			token: 'passed',
		});

		expect(sentToken()).toBe('passed');
	});

	it('sends nothing without any token', async () => {
		await expect(
			downloadFilesAsZip({
				filesToDownload,
				apiUrl: '/api',
			}),
		).rejects.toThrow('no access token');
		expect(fetchMock).not.toHaveBeenCalled();
	});
});
