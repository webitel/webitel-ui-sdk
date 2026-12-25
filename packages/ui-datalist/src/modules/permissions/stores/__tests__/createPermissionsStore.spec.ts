import { AccessMode, AccessRuleName } from '@webitel/api-services/enums';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createPermissionsStore } from '../createPermissionsStore';

vi.mock('../_internals/headers', () => ({
	headers: [],
}));

const access = (granted: string) => {
	const rule = (letter: string) => ({
		id: 1,
		rule: [
			...granted,
		]
			.filter((char) => char === letter)
			.join(''),
	});
	return {
		x: rule('x'),
		r: rule('r'),
		w: rule('w'),
		d: rule('d'),
	};
};

const row = (id: string, granted = 'r') => ({
	id,
	grantee: {
		id,
	},
	access: access(granted),
});

const setup = async () => {
	const apiModule = {
		getPermissionsList: vi.fn(async ({ page }) => ({
			items: [
				row(page === 1 ? '1' : '11'),
			],
			next: page === 1,
		})),
		patchPermissions: vi.fn(),
	};
	const store = createPermissionsStore('permissions', {
		apiModule,
		storeType: 'pinia',
	})();
	await store.initialize({
		parentId: '5',
	});
	return {
		...apiModule,
		store,
	};
};

describe('createPermissionsStore', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
	});

	it('sends nothing when the picked mode is already set', async () => {
		const { store, patchPermissions } = await setup();

		await store.changeAccessMode({
			item: row('1', ''),
			ruleName: AccessRuleName.W,
			mode: AccessMode.Forbidden,
		});
		await store.changeAccessMode({
			item: row('1', 'w'),
			ruleName: AccessRuleName.W,
			mode: AccessMode.Allow,
		});

		expect(patchPermissions).not.toHaveBeenCalled();
	});

	it('leaves a grantee from another page as is', async () => {
		const { store, patchPermissions } = await setup();

		await store.addRolePermissions({
			id: 11,
		});

		expect(patchPermissions).not.toHaveBeenCalled();
	});

	it('grants read to a new grantee', async () => {
		const { store, patchPermissions } = await setup();

		await store.addRolePermissions({
			id: 12,
		});

		expect(patchPermissions).toHaveBeenCalledWith({
			id: '5',
			changes: [
				{
					grantee: 12,
					grants: 'r',
				},
			],
		});
	});

	it('takes back every right of a removed row in one patch', async () => {
		const { store, patchPermissions } = await setup();

		await store.removeRolePermissions(row('1', 'wwd'));

		expect(patchPermissions).toHaveBeenCalledTimes(1);
		expect(patchPermissions.mock.calls[0][0].changes).toEqual([
			{
				grantee: 1,
				grants: 'wd',
			},
		]);
	});

	it('rejects a non-numeric grantee before the patch', async () => {
		const { store, patchPermissions } = await setup();

		await expect(
			store.addRolePermissions({
				id: 'a',
			}),
		).rejects.toThrow('numeric');
		await expect(store.removeRolePermissions(row('a'))).rejects.toThrow(
			'numeric',
		);
		expect(patchPermissions).not.toHaveBeenCalled();
	});
});
