import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createPermissionsStore } from '../createPermissionsStore';

vi.mock('../_internals/headers', () => ({
	headers: [],
}));

const row = (grantee: string) => ({
	id: grantee,
	grantee: {
		id: grantee,
	},
	access: {},
});

const deferred = () => {
	let resolve: (value: unknown) => void = () => {};
	const promise = new Promise((res) => {
		resolve = res;
	});
	return {
		promise,
		resolve,
	};
};

const flush = () => new Promise((resolve) => setTimeout(resolve));

describe('createPermissionsStore reuse across records', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
	});

	it('ignores a list answered for the record that was left', async () => {
		const first = deferred();
		const second = deferred();
		const getPermissionsList = vi
			.fn()
			.mockReturnValueOnce(first.promise)
			.mockReturnValueOnce(second.promise);
		const store = createPermissionsStore('reuse/permissions', {
			apiModule: {
				getPermissionsList,
				patchPermissions: vi.fn(),
			},
		})();

		store.initialize({
			parentId: 'A',
		});
		await flush();
		store.$reset();
		store.initialize({
			parentId: 'B',
		});
		await flush();
		second.resolve({
			items: [
				row('900'),
			],
		});
		await flush();
		first.resolve({
			items: [
				row('555'),
			],
		});
		await flush();

		expect(store.dataList.map(({ id }) => id)).toEqual([
			'900',
		]);
	});

	it('does not load for the previous record after a reset', async () => {
		const getPermissionsList = vi.fn().mockResolvedValue({
			items: [],
		});
		const store = createPermissionsStore('cleared/permissions', {
			apiModule: {
				getPermissionsList,
				patchPermissions: vi.fn(),
			},
		})();

		await store.initialize({
			parentId: 'A',
		});
		store.$reset();
		await store.loadDataList();

		expect(getPermissionsList).toHaveBeenCalledOnce();
	});
});
