import { describe, expect, it } from 'vitest';

import starToSearch from '../starToSearch.transformer';

describe('starToSearch', () => {
	it.each([
		1,
		true,
		{},
	])('leaves a non-string value unchanged: %o', (value) => {
		expect(
			starToSearch('q')({
				q: value,
			}),
		).toEqual({
			q: value,
		});
	});

	it('appends a star to a string value', () => {
		expect(
			starToSearch('q')({
				q: 'abc',
			}),
		).toEqual({
			q: 'abc*',
		});
	});

	it('keeps a string that already ends with a star', () => {
		expect(
			starToSearch()({
				search: 'abc*',
			}),
		).toEqual({
			search: 'abc*',
		});
	});
});
