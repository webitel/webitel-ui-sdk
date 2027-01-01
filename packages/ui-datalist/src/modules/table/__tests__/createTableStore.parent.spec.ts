import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createTableStore } from '../createTableStore.store';

const flush = () => new Promise((resolve) => setTimeout(resolve));

const setup = (namespace: string) => {
	const apiModule = {
		getList: vi.fn().mockImplementation(async ({ parentId }) => ({
			items: [
				{
					id: `${parentId}-row`,
					enabled: false,
				},
			],
		})),
		patch: vi.fn(),
	};
	const store = createTableStore(namespace, {
		apiModule,
		headers: [],
		disablePersistence: true,
	})();
	return {
		apiModule,
		store,
	};
};

describe('nested table rows', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
	});

	it('are dropped as soon as the parent changes', async () => {
		const { apiModule, store } = setup('parents/datalist');
		await store.initialize({
			parentId: 'A',
		});
		apiModule.getList.mockReturnValueOnce(new Promise(() => {}));

		store.initialize({
			parentId: 'B',
		});
		await flush();

		expect(store.dataList).toEqual([]);
	});

	it('are patched by id when one is given', async () => {
		const { apiModule, store } = setup('patched/datalist');
		await store.initialize({
			parentId: 'A',
		});

		await store.patchItemProperty({
			index: 0,
			id: 'missing',
			path: 'enabled',
			value: true,
		});
		expect(apiModule.patch).not.toHaveBeenCalled();

		await store.patchItemProperty({
			index: 5,
			id: 'A-row',
			path: 'enabled',
			value: true,
		});
		expect(apiModule.patch).toHaveBeenCalledWith(
			expect.objectContaining({
				id: 'A-row',
				parentId: 'A',
			}),
		);
	});
});
