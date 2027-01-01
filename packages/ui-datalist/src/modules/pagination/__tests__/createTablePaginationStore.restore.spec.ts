import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';

import { createTablePaginationStore } from '../createTablePaginationStore';

const restoreFrom = async (query: Record<string, string>) => {
	const router = createRouter({
		history: createMemoryHistory(),
		routes: [
			{
				path: '/',
				component: {
					template: '<div />',
				},
			},
		],
	});
	await router.push({
		path: '/',
		query,
	});
	const useStore = createTablePaginationStore('restore', {} as never);
	let store: ReturnType<typeof useStore> | undefined;
	let restored: Promise<unknown> | undefined;

	mount(
		defineComponent({
			setup: () => {
				store = useStore();
				restored = store.setupPersistence();
				return () => h('div');
			},
		}),
		{
			global: {
				plugins: [
					router,
				],
			},
		},
	);
	await restored;

	return store;
};

describe('restoring pagination from a link', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
	});

	it('keeps the defaults for a page or size that is not a positive integer', async () => {
		const store = await restoreFrom({
			page: '-1',
			size: '1.5',
		});

		expect(store?.page).toBe(1);
		expect(store?.size).toBe(10);
	});

	it('limits a very large size', async () => {
		const store = await restoreFrom({
			page: '3',
			size: '1000000',
		});

		expect(store?.page).toBe(3);
		expect(store?.size).toBe(1000);
	});
});
