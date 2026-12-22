import { describe, expect, it } from 'vitest';

import {
	getCallMediaUrl,
	getMediaDownloadUrl,
	getMediaStreamUrl,
	getMediaUrl,
} from '../media';

const auth = {
	baseUrl: '/api',
	accessToken: 'token',
};

describe('media urls', () => {
	it('keep their format for regular ids', () => {
		expect(
			getMediaStreamUrl('7', {
				auth,
			}),
		).toBe('/api/storage/media/7/stream?access_token=token');
		expect(
			getCallMediaUrl(7, {
				auth,
				download: true,
			}),
		).toBe('/api/storage/recordings/7/download?access_token=token');
		expect(
			getMediaUrl('7', {
				auth,
				isThumb: true,
			}),
		).toBe(
			'/api/storage/file/7/stream?access_token=token&fetch_thumbnail=true',
		);
	});

	it('encode the id and the token', () => {
		expect(
			getMediaDownloadUrl('7?a', {
				auth: {
					...auth,
					accessToken: 'a&b=c',
				},
			}),
		).toBe('/api/storage/media/7%3Fa/download?access_token=a%26b%3Dc');
	});

	it.each([
		'..',
		'.',
		'../../x',
	])('are not built for id %j', (id) => {
		expect(() =>
			getMediaStreamUrl(id, {
				auth,
			}),
		).toThrow('dot segments');
	});
});
