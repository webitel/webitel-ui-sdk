import type { RegleBehaviourOptions } from '@regle/core';
import {
	type RegleSchemaBehaviourOptions,
	useRegleSchema,
} from '@regle/schemas';
import type { ApiModule } from '@webitel/api-services/api/types';
import { getDefaultsFromZodSchema } from '@webitel/api-services/utils';
import { defineStore } from 'pinia';
import type { MaybeRef } from 'vue';
import { effectScope, nextTick, ref, toRaw, toValue, watch } from 'vue';
import type { z } from 'zod/v4';

import type {
	CardItemId,
	CardParentId,
	NestedList,
} from '../types/CardStore.types';

const defaultRegleValidationOptions: RegleSchemaBehaviourOptions &
	RegleBehaviourOptions = {
	autoDirty: true, // compute errors only on $validate() fn (btn click)
	syncState: {
		onValidate: true, // make zod defaults fill state
	},
};

const isValidId = (id?: string | number | null) =>
	!/[/?#\\]|\.\./.test(String(id ?? ''));

export const createCardStore = <
	Entity extends {
		id?: string | number;
	} = {
		id?: string | number;
	},
>({
	namespace,
	apiModule,
	standardValidationSchema,
	validationSchemaOptions,
}: {
	namespace: string;
	standardValidationSchema: MaybeRef<z.ZodType>;
	/**
	 * Every method on {@link ApiModule} is optional, but a card store reads and
	 * writes one item, so these three are required here.
	 */
	apiModule: ApiModule<Entity> &
		Required<Pick<ApiModule<Entity>, 'get' | 'add' | 'update'>>;
	validationSchemaOptions?: RegleSchemaBehaviourOptions;
}) => {
	return defineStore(namespace, () => {
		// card data vars
		const parentId = ref<CardItemId>();
		const itemId = ref<CardParentId>();

		// readonly, state on backend
		const originalItemInstance = ref<Readonly<Entity>>({} as Entity);

		// draft, changeable using ui controls, but not saved yet
		const draftItemInstance = ref<Entity>({} as Entity);

		/**
		 * sync draft to original, after original changes
		 * NOTE! it's only 1 way binding
		 */
		watch(originalItemInstance, (value) => {
			draftItemInstance.value = structuredClone(toRaw(value));
		});

		// card state vars
		const validationSchema = ref();

		// processing progress vars
		const isLoading = ref(false);
		const isSaving = ref(false);
		const error = ref<unknown>(null); // if needed

		// @regle/core auto-binds to whatever effect scope is active on first
		// useRegleSchema() call — here, the opening card component's. It then
		// tears r$ down when THAT unmounts, even though this store outlives it.
		// A detached scope keeps regle alive for the store's lifetime
		let validationScope: ReturnType<typeof effectScope>;
		const createValidationSchema = () => {
			validationScope?.stop();
			validationScope = effectScope(true);
			validationScope.run(() => {
				validationSchema.value = useRegleSchema(
					draftItemInstance,
					standardValidationSchema,
					{
						...defaultRegleValidationOptions,
						...validationSchemaOptions,
					},
				);
			});
		};
		createValidationSchema();

		let cardGeneration = 0;
		let loadRequest = 0;
		let pendingCreation: Promise<void> | null = null;
		let pendingSaves = 0;

		const startCardGeneration = () => {
			cardGeneration += 1;
			loadRequest += 1;
			pendingCreation = null;
			pendingSaves = 0;
			isLoading.value = false;
			isSaving.value = false;
			error.value = null;
		};

		const loadItem = async () => {
			loadRequest += 1;
			const request = loadRequest;
			isLoading.value = true;
			try {
				const item = await apiModule.get({
					id: itemId.value,
					itemId: itemId.value, // compat, use "id" instead
					parentId: parentId.value,
				});
				if (request !== loadRequest) return;
				originalItemInstance.value = item;
			} catch (err) {
				if (request !== loadRequest) return;
				error.value = err;
				throw err;
			} finally {
				if (request === loadRequest) {
					isLoading.value = false;
				}
			}
		};

		const createItem = ({
			data,
			parentId,
		}: {
			data: Entity;
			parentId?: string | number | null;
		}) => {
			return apiModule.add({
				itemInstance: data,
				parentId,
			});
		};
		const updateItem = ({
			data,
			itemId,
			parentId,
		}: {
			data: Entity;
			itemId: string | number | null;
			parentId?: string | number | null;
		}) => {
			return apiModule.update({
				itemInstance: data,
				itemId,
				parentId,
			});
		};

		const persistItem = async (draft: Entity) => {
			const generation = cardGeneration;
			let responseItem: Entity; // use response after add/update instead of sending "get" request

			if (itemId.value) {
				responseItem = await updateItem({
					data: draft,
					itemId: itemId.value,
					parentId: parentId.value,
				});
			} else {
				responseItem = await createItem({
					data: draft,
					parentId: parentId.value,
				});
			}

			if (generation !== cardGeneration) return;

			originalItemInstance.value = responseItem;
			itemId.value = responseItem.id;
		};

		const saveItem = (draft: Entity) => {
			if (pendingCreation) return pendingCreation;

			const generation = cardGeneration;
			const isCreation = !itemId.value;
			pendingSaves += 1;
			isSaving.value = true;

			const request = persistItem(draft).finally(() => {
				if (generation !== cardGeneration) return;
				if (isCreation) pendingCreation = null;
				pendingSaves -= 1;
				isSaving.value = pendingSaves > 0;
			});
			if (isCreation) pendingCreation = request;

			return request;
		};

		const initializeItemInstance = async () => {
			if (itemId.value) {
				await loadItem();
			} else if (standardValidationSchema) {
				const generation = cardGeneration;
				const defaults = await getDefaultsFromZodSchema(
					toValue(standardValidationSchema),
					draftItemInstance.value,
				);
				if (generation !== cardGeneration) return;
				draftItemInstance.value = defaults;
			} else {
				draftItemInstance.value = {} as Entity;
			}
		};

		/**
		 * The lists of the card's nested tabs. They live in stores of their own,
		 * shared by every card of this kind and outliving all of them, so the card
		 * that filled them is the one that has to empty them.
		 *
		 * [WTEL-10350](https://webitel.atlassian.net/browse/WTEL-10350)
		 */
		const nestedLists = new Set<NestedList>();

		const registerNestedList = (list: NestedList) => {
			nestedLists.add(list);
		};

		const initialize = async ({
			itemId: initialItemId,
			parentId: initialParentId,
		}: {
			itemId?: string | number | null;
			parentId?: CardParentId;
		} = {}) => {
			if (!isValidId(initialItemId) || !isValidId(initialParentId)) {
				error.value = new Error('Card id is not valid');
				return Promise.reject(error.value);
			}

			const opensNewItem = initialItemId === 'new' || initialItemId === null;
			const leavesItem = opensNewItem && !!itemId.value;
			const opensAnotherItem =
				!opensNewItem &&
				!!initialItemId &&
				String(initialItemId) !== String(itemId.value ?? '');
			const changesParent =
				!!initialParentId &&
				String(initialParentId) !== String(parentId.value ?? '');

			if (leavesItem || opensAnotherItem || changesParent) {
				startCardGeneration();
			}

			if (initialParentId) {
				parentId.value = initialParentId;
			}

			if (leavesItem) {
				itemId.value = null;
				createValidationSchema();
				originalItemInstance.value = {} as Entity;
				draftItemInstance.value = {} as Entity;
				await nextTick();
			} else if (!opensNewItem && initialItemId) {
				itemId.value = initialItemId;
			}

			return initializeItemInstance();
		};

		const $reset = () => {
			for (const list of nestedLists) list.$reset();
			nestedLists.clear();

			startCardGeneration();

			itemId.value = null;
			parentId.value = null;
			createValidationSchema();

			originalItemInstance.value = {} as Entity;
		};

		return {
			parentId,
			itemId,
			originalItemInstance,
			draftItemInstance,

			validationSchema,

			isLoading,
			isSaving,
			error,

			initialize,
			saveItem,
			$reset,
			registerNestedList,
		};
	});
};
