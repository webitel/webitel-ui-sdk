import { describe, expect, it } from 'vitest';

import { formatDuration } from '../formatDuration';

describe('formatDuration', () => {
	it.each([
		[
			7,
			'0:07',
		],
		[
			65,
			'1:05',
		],
		[
			3723,
			'1:02:03',
		],
		[
			59.9,
			'0:59',
		],
		[
			0,
			'0:00',
		],
	])('%s s → %s', (seconds, expected) => {
		expect(
			formatDuration({
				seconds,
			}),
		).toBe(expected);
	});

	it('shows 0:00 for a length the browser does not know', () => {
		expect(
			formatDuration({
				seconds: Number.NaN,
			}),
		).toBe('0:00');
		expect(
			formatDuration({
				seconds: Number.POSITIVE_INFINITY,
			}),
		).toBe('0:00');
	});
});
