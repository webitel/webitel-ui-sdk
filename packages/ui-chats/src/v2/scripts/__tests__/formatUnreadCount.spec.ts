import { describe, expect, it } from 'vitest';

import { formatUnreadCount } from '../formatUnreadCount';

describe('formatUnreadCount', () => {
	it.each([
		[
			undefined,
			null,
		],
		[
			0,
			null,
		],
		[
			1,
			'1',
		],
		[
			99,
			'99',
		],
		[
			100,
			'99+',
		],
		[
			1500,
			'99+',
		],
	])('shows %s as %s', (count, shown) => {
		expect(formatUnreadCount(count)).toBe(shown);
	});
});
