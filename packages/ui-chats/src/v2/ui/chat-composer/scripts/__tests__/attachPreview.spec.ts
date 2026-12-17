import { describe, expect, it } from 'vitest';

import { cellSpan } from '../attachPreview';

const spans = (count: number) =>
	Array.from(
		{
			length: count,
		},
		(_, index) =>
			cellSpan({
				index,
				count,
			}),
	).join(' ');

describe('cellSpan', () => {
	it.each([
		[
			1,
			'single',
		],
		[
			2,
			'half half',
		],
		[
			3,
			'third third third',
		],
		[
			4,
			'half half half half',
		],
		[
			5,
			'third third third half half',
		],
		[
			6,
			'third third third third third third',
		],
		[
			7,
			'third third third half half half half',
		],
	])('%s files → %s', (count, expected) => {
		expect(spans(count)).toBe(expected);
	});
});
