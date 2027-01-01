import { shallowMount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';

import { createTableStore } from '../../../../../packages/ui-datalist/src/modules/table/createTableStore.store';
import AgentPdfsTab from '../agent-pdfs-tab.vue';

const NAMESPACE = 'agent-pdfs';

const flush = async () => {
	for (let i = 0; i < 5; i += 1) {
		await new Promise((resolve) => setTimeout(resolve));
	}
};

describe('AgentPdfsTab', () => {
	let router: Router;
	let getList: ReturnType<typeof vi.fn>;

	beforeEach(async () => {
		localStorage.clear();
		sessionStorage.clear();
		setActivePinia(createPinia());

		router = createRouter({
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
		await router.push('/');
		await router.isReady();

		getList = vi.fn().mockResolvedValue({
			items: [],
			next: false,
		});
	});

	const createStore = () =>
		createTableStore(NAMESPACE, {
			apiModule: {
				getList,
			},
			headers: [],
		});

	const mountTab = (store: unknown) =>
		shallowMount(AgentPdfsTab, {
			props: {
				store,
				entityIdKey: 'agentId',
				entityIdValue: '2',
				isCreatedAtFilter: false,
				getMediaUrlAuth: () => ({
					baseUrl: '/api',
					accessToken: 't',
				}),
			},
			global: {
				plugins: [
					router,
				],
			},
		});

	const restoreSession = (agentId: string) => {
		sessionStorage.setItem(
			`${NAMESPACE}/filters`,
			JSON.stringify({
				agentId_val: agentId,
			}),
		);
		sessionStorage.setItem(`${NAMESPACE}/page`, '3');
	};

	const requested = () =>
		getList.mock.calls.map(([params]) => [
			params.agentId,
			params.page,
		]);

	it('loads once with the entity of the card', async () => {
		mountTab(createStore()());
		await flush();

		expect(requested()).toEqual([
			[
				'2',
				1,
			],
		]);
	});

	it('keeps the restored page of the same entity', async () => {
		restoreSession('2');

		mountTab(createStore()());
		await flush();

		expect(requested()).toEqual([
			[
				'2',
				3,
			],
		]);
	});

	it('never requests the entity left in the session', async () => {
		restoreSession('1');
		getList.mockRejectedValue(new Error('offline'));
		const store = createStore()();
		const initialize = store.initialize;
		store.initialize = (params) => initialize(params).catch(() => {});

		mountTab(store);
		await flush();

		expect(requested()).toEqual([
			[
				'2',
				1,
			],
		]);
		expect(store.filtersManager.getFilter('agentId')?.value).toBe('2');
	});

	it('keeps the page when the tab is opened again', async () => {
		const store = createStore()();
		mountTab(store).unmount();
		await flush();
		store.updatePage(3);
		await flush();
		getList.mockClear();

		mountTab(store);
		await flush();

		expect(requested()).toEqual([
			[
				'2',
				3,
			],
		]);
	});
});
