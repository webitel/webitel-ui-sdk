import {
	type ComputedRef,
	computed,
	type InjectionKey,
	inject,
	provide,
} from 'vue';

import { ComponentDensity } from '../../enums';

const DensityKey: InjectionKey<ComputedRef<ComponentDensity>> =
	Symbol('density');

/**
 * Resolves the density of a structural component (wt-page, wt-layout,
 * wt-content-wrapper) and shares it with nested ones.
 * Priority: own `density` prop, then the nearest parent's density,
 * then `ComponentDensity.DEFAULT`.
 */
export const useDensity = (props: { density?: ComponentDensity }) => {
	const parentDensity = inject(DensityKey, null);
	const density = computed(
		() => props.density ?? parentDensity?.value ?? ComponentDensity.DEFAULT,
	);
	provide(DensityKey, density);
	return density;
};
