import { computed, type Ref } from 'vue';

import type { PrimevueInstance } from '../../types/PrimevueInstance';

// [Claude] Accepts any component template ref: PrimeVue's published instance types don't declare `$el`, so only `PrimevueInstance` below describes it.
export const useInputControl = (input: Readonly<Ref<unknown>>) => {
	// inputnumber has span wrapper while inputtext hasnt
	const inputEl = computed(() => {
		const el = (input.value as PrimevueInstance | null | undefined)?.$el;
		if (el instanceof HTMLInputElement) {
			return el;
		} else {
			return el?.querySelector('input');
		}
	});

	const focus = () => {
		inputEl.value?.focus();
	};

	const removeAutocomplete = () => {
		inputEl.value?.setAttribute('autocomplete', 'off');
	};

	// prevent double triggering
	const handleKeyup = (e: Event) => e.stopPropagation();

	return {
		focus,
		handleKeyup,
		removeAutocomplete,
	};
};
