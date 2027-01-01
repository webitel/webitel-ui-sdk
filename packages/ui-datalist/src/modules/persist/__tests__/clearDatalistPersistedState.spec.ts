import { beforeEach, describe, expect, it } from 'vitest';

import { clearDatalistPersistedState } from '../clearDatalistPersistedState';

describe('clearDatalistPersistedState', () => {
	beforeEach(() => {
		localStorage.clear();
		sessionStorage.clear();
	});

	it('removes filters, search mode and the cached preset', () => {
		sessionStorage.setItem('contacts/datalist/filters', '{}');
		localStorage.setItem('contacts/datalist/searchMode', 'name');
		localStorage.setItem('cases/presets/preset', '1');

		clearDatalistPersistedState();

		expect(sessionStorage.length).toBe(0);
		expect(localStorage.length).toBe(0);
	});

	it('keeps column settings and unrelated keys', () => {
		localStorage.setItem('contacts/datalist/headers/fields', 'name');
		localStorage.setItem('access-token', 'token');

		clearDatalistPersistedState();

		expect(localStorage.getItem('contacts/datalist/headers/fields')).toBe(
			'name',
		);
		expect(localStorage.getItem('access-token')).toBe('token');
	});
});
