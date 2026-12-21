import { describe, expect, it } from 'vitest';

import { formatFileSize } from '../formatFileSize';

describe('formatFileSize', () => {
	it.each([
		{
			size: 512,
			text: '512 B',
		},
		{
			size: 1454,
			text: '1.42 kB',
		},
		{
			size: 66 * 1024,
			text: '66 kB',
		},
		{
			size: 9_500_000,
			text: '9.06 MB',
		},
		{
			size: 2.1 * 1024 ** 3,
			text: '2.1 GB',
		},
		{
			size: '2048',
			text: '2 kB',
		},
	])('writes $size as $text', ({ size, text }) => {
		expect(formatFileSize(size)).toBe(text);
	});

	it('stops at GB', () => {
		expect(formatFileSize(3 * 1024 ** 4)).toBe('3072 GB');
	});

	it('writes an empty file as 0 B', () => {
		expect(formatFileSize(0)).toBe('0 B');
	});

	it('writes nothing for what is no size', () => {
		expect(formatFileSize(undefined)).toBe('');
		expect(formatFileSize('abc')).toBe('');
		expect(formatFileSize(-1)).toBe('');
	});
});
