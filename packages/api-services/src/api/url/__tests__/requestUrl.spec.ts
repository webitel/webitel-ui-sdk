import { describe, expect, it } from 'vitest';

import { encodePathParam, hasDotSegment } from '../requestUrl';

describe('hasDotSegment', () => {
	it.each([
		'/users/..',
		'/users/../roles',
		'/users/./7',
		'/users/%2e%2e/roles',
		'/users/.%2E/roles',
		'/users/1%2F..%2F..%2Froles',
		'/users/1%252F..%252Froles',
		'/users/1\\..\\roles',
		'/users/1%5C..%5Croles',
		'/users/.\t./roles',
		'/users/%2e%2e/100%zz',
	])('finds one in %j', (url) => {
		expect(hasDotSegment(url)).toBe(true);
	});

	it.each([
		'',
		'/users/7',
		'role/metadata/access',
		'/users/a..b',
		'/users/...',
		'/users/100%25',
		'/users/1%2F2',
		'/users?q=../x',
		'/users#../x',
	])('finds none in %j', (url) => {
		expect(hasDotSegment(url)).toBe(false);
	});
});

describe('encodePathParam', () => {
	it.each([
		[
			'7',
			'7',
		],
		[
			7,
			'7',
		],
		[
			'a/b',
			'a%2Fb',
		],
		[
			'7?x',
			'7%3Fx',
		],
		[
			'7#x',
			'7%23x',
		],
		[
			'100%',
			'100%25',
		],
	])('encodes %j', (value, encoded) => {
		expect(encodePathParam(value)).toBe(encoded);
	});
});
