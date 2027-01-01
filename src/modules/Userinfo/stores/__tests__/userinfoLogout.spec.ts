import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
	getSessionUser,
	LOGOUT_MARKER_KEY,
	notifySessionUser,
	onRemoteLogout,
} from '../../../../scripts/sessionHooks';
import { logout } from '../../api/UserinfoAPI';
import { createUserinfoStore } from '../userinfoStore';

vi.mock('../../api/UserinfoAPI', () => ({
	getSession: vi.fn(),
	getUiVisibilityAccess: vi.fn(),
	logout: vi.fn(),
}));

describe('logoutUser', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		vi.stubEnv('VITE_AUTH_URL', '/auth');
		localStorage.setItem('access-token', 't');
		localStorage.setItem('contacts/searchMode', 'name');
		localStorage.setItem('contacts/columns', 'name');
		sessionStorage.setItem('contacts/filters', '{}');
	});

	afterEach(() => {
		localStorage.clear();
		sessionStorage.clear();
		vi.unstubAllEnvs();
	});

	const expectCleared = () => {
		expect(localStorage.getItem('access-token')).toBeNull();
		expect(localStorage.getItem('contacts/searchMode')).toBeNull();
		expect(localStorage.getItem('contacts/columns')).toBe('name');
		expect(sessionStorage.getItem('contacts/filters')).toBeNull();
		expect(localStorage.getItem(LOGOUT_MARKER_KEY)).toBeTruthy();
	};

	it('clears the account state', async () => {
		vi.mocked(logout).mockResolvedValue(undefined as never);

		await createUserinfoStore()().logoutUser();

		expectCleared();
	});

	it('clears the account state when the request fails', async () => {
		vi.mocked(logout).mockRejectedValue(new Error('offline'));

		const store = createUserinfoStore()();
		store.userId = '7';
		notifySessionUser('7');
		localStorage.setItem('usersWithShownNotifications', '["7"]');

		await expect(store.logoutUser()).rejects.toThrow('offline');

		expectCleared();
		expect(getSessionUser()).toBeNull();
		expect(localStorage.getItem('usersWithShownNotifications')).toBe('[]');
	});

	it('tells subscribers about a logout in another tab', () => {
		const hook = vi.fn();
		const unsubscribe = onRemoteLogout(hook);

		window.dispatchEvent(
			new StorageEvent('storage', {
				key: LOGOUT_MARKER_KEY,
				newValue: '1',
			}),
		);
		unsubscribe();

		expect(hook).toHaveBeenCalledOnce();
	});
});
