import type { RegleSchema } from '@regle/schemas';
import { refDebounced } from '@vueuse/core';
import { type StoreDefinition, storeToRefs } from 'pinia';
import {
	computed,
	type MaybeRefOrGetter,
	onUnmounted,
	type Ref,
	toValue,
	watch,
} from 'vue';

import { useCardAnyFieldEditedWatcher } from './useCardAnyFieldEditedWatcher';
import { useCardIsNew } from './useCardIsNew';
import { useCardRouting } from './useCardRouting';
import { useCardSaveAction } from './useCardSaveAction';
import {
	type NestedListsOwner,
	provideCardStore,
} from './useCardStoreProvider';
import { useCardValidation } from './useCardValidation';
import { useItemCardSaveText } from './useItemCardSaveText';

export const useCardComponent = <
	// biome-ignore lint/suspicious/noExplicitAny: matches RegleSchema's own state constraint
	CardEntity extends Record<string, any>,
>({
	useCardStore,
	onLoadErrorHandler,
	manualSetup = false,
	hasSaveAccess,
}: {
	useCardStore: StoreDefinition;
	onLoadErrorHandler?: (err: unknown) => void;
	/**
	 * When `true` — the composable skips automatic initialization and
	 * `onUnmounted` reset. Use this when you need manual control over
	 * the card lifecycle (e.g. inside `useNestedCardComponent`).
	 *
	 * @default false
	 */
	manualSetup?: boolean;
	/**
	 * [Claude] Save access from the app's access control, folded into
	 * `disabledSave`. Omitted means access is granted.
	 *
	 * @default true
	 */
	hasSaveAccess?: MaybeRefOrGetter<boolean>;
}) => {
	const cardStore = useCardStore();

	// the nested tabs register their lists here, and the card empties them.
	// `useCardStore` is a bare StoreDefinition, as everywhere else in here, so
	// the store's own shape has to be asserted rather than inferred
	provideCardStore(cardStore as unknown as NestedListsOwner);

	const {
		itemId,
		originalItemInstance,
		validationSchema,
		isLoading,
		isSaving,
		error,
	} = storeToRefs(cardStore);

	const { initialize, saveItem, $reset } = cardStore;

	const { modelValue, validationFields, hasValidationErrors, validate } =
		useCardValidation<CardEntity>({
			validationSchema: validationSchema as Ref<RegleSchema<CardEntity>>,
		});

	const { isAnyFieldEdited } = useCardAnyFieldEditedWatcher({
		value: modelValue,
	});

	const debouncedIsLoading = refDebounced(isLoading, 300);

	const { isNew } = useCardIsNew({
		itemId,
	});

	const { saveText } = useItemCardSaveText({
		isNew,
		isAnyFieldEdited,
	});

	const disabledSave = computed<boolean>(
		() =>
			!(toValue(hasSaveAccess) ?? true) ||
			!!isSaving.value ||
			!isAnyFieldEdited.value ||
			hasValidationErrors.value,
	);

	const { save } = useCardSaveAction<CardEntity>({
		validate, // fixme: type
		saveItem,
	});

	const { routeId } = useCardRouting({
		itemId,
		manualSetup,
	});

	if (!manualSetup) {
		initialize({
			itemId: routeId.value,
		});
		onUnmounted($reset);
	}

	watch(error, (err) => {
		if (onLoadErrorHandler) onLoadErrorHandler(err);
	});

	return {
		// models
		modelValue,

		// state
		debouncedIsLoading,
		originalItemInstance,
		error,

		// computed
		isNew,
		saveText,
		hasValidationErrors,
		isAnyFieldEdited,
		disabledSave,
		validationFields,

		// actions
		save,
	};
};
