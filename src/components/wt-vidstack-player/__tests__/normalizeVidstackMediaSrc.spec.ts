import { describe, expect, it } from 'vitest';

import { normalizeVidstackMediaSrc } from '../utils/normalizeVidstackMediaSrc';

describe('normalizeVidstackMediaSrc', () => {
	it.each([
		'application/x-mpegurl',
		'application/vnd.apple.mpegurl',
		'video/x-mpegurl',
		'application/dash+xml',
		'?',
	])('does not pass the %s type to the player', (type) => {
		expect(
			normalizeVidstackMediaSrc({
				src: '/api/storage/file/1/stream',
				type,
			}),
		).toEqual({
			src: '/api/storage/file/1/stream',
			type: 'video/mp4',
		});
	});

	it.each([
		'/a/index.m3u8',
		'/a/index.mpd?x=1',
	])('drops the manifest url %s', (src) => {
		expect(
			normalizeVidstackMediaSrc({
				src,
				type: 'video/mp4',
			}).src,
		).toBe('');
	});
});
