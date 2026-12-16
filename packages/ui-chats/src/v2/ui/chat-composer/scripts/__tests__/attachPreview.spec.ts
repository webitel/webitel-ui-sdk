import { describe, expect, it } from 'vitest';

import { cellSpan, fileExtension } from '../attachPreview';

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

describe('fileExtension', () => {
	it('takes the extension from the name, lower-cased', () => {
		expect(fileExtension(new File([], 'Report.PDF'))).toBe('pdf');
	});

	it('falls back to the MIME subtype', () => {
		expect(
			fileExtension(
				new File([], 'scan', {
					type: 'image/png',
				}),
			),
		).toBe('png');
	});
});
