import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod/v4';

import { createCardStore } from '../createCardStore';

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

const setup = (namespace: string) => {
	const apiModule = {
		get: vi.fn().mockImplementation(async ({ id }) => ({
			id,
			name: `item ${id}`,
		})),
		add: vi.fn().mockImplementation(async () => ({
			id: 100,
		})),
		update: vi.fn().mockImplementation(async ({ itemId }) => ({
			id: itemId,
		})),
	};
	const store = createCardStore({
		namespace,
		apiModule,
		standardValidationSchema: z.object({
			name: z.string().optional(),
		}),
	})();
	return {
		apiModule,
		store,
	};
};

describe('createCardStore lifecycle', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
	});

	it('creates instead of updating after moving from a record to a new one', async () => {
		const { apiModule, store } = setup('moving/card');

		await store.initialize({
			itemId: 5,
		});
		await store.initialize({
			itemId: 'new',
		});

		expect(store.itemId).toBeNull();
		expect(store.draftItemInstance.name).toBeUndefined();

		await store.saveItem({});

		expect(apiModule.add).toHaveBeenCalledOnce();
		expect(apiModule.update).not.toHaveBeenCalled();
	});

	it('ignores a late answer for the previous record', async () => {
		const { apiModule, store } = setup('late/card');
		const slow = deferred();
		apiModule.get.mockReturnValueOnce(slow.promise);

		const first = store.initialize({
			itemId: 5,
		});
		await store.initialize({
			itemId: 7,
		});
		slow.resolve({
			id: 5,
		});
		await first;

		expect(store.originalItemInstance.id).toBe(7);
		expect(store.itemId).toBe(7);
	});

	it('ignores a save answered after the card was left', async () => {
		const { apiModule, store } = setup('left/card');
		const slow = deferred();
		apiModule.add.mockReturnValueOnce(slow.promise);

		const saving = store.saveItem({});
		store.$reset();
		slow.resolve({
			id: 100,
		});
		await saving;

		expect(store.itemId).toBeNull();
		expect(store.isSaving).toBe(false);
	});

	it('creates once when saved twice in a row', async () => {
		const { apiModule, store } = setup('twice/card');

		const first = store.saveItem({});
		const second = store.saveItem({});

		expect(store.isSaving).toBe(true);
		await Promise.all([
			first,
			second,
		]);
		expect(apiModule.add).toHaveBeenCalledOnce();
		expect(store.isSaving).toBe(false);
	});

	it('sends every update of an existing record', async () => {
		const { apiModule, store } = setup('updates/card');
		await store.initialize({
			itemId: 5,
		});

		await Promise.all([
			store.saveItem({
				id: 5,
			}),
			store.saveItem({
				id: 5,
			}),
		]);

		expect(apiModule.update).toHaveBeenCalledTimes(2);
	});
});
