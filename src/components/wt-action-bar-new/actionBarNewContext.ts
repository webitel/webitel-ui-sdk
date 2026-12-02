import {
	type InjectionKey,
	inject,
	provide,
	type ShallowRef,
	shallowRef,
} from 'vue';

/**
 * [Claude] Page ↔ bar ↔ tab. The bar puts its actions block here; a tab teleports its
 * actions into it via `<wt-action-bar-new-actions>`. Must be provided by the page
 * (common ancestor): tab content is a sibling of the bar, so it cannot inject from the bar.
 */
export interface ActionBarNewContext {
	/** [Claude] actions block of the bar, `null` until the bar is mounted */
	target: ShallowRef<HTMLElement | null>;
	setTarget: (el: HTMLElement | null) => void;
}

/**
 * [Claude] Symbol.for (global registry), not Symbol(): apps register components from the
 * built `dist` (plugin) but import `provideActionBarNew` from `src` (composables) — two module
 * copies. A plain Symbol() differs between them, so inject() finds nothing and actions vanish.
 */
const ActionBarNewKey: InjectionKey<ActionBarNewContext> = Symbol.for(
	'webitel-ui-sdk:wt-action-bar-new',
);

/** [Claude] Called once by the page that renders `<wt-action-bar-new>` and the tab content. */
export const provideActionBarNew = (): ActionBarNewContext => {
	const target = shallowRef<HTMLElement | null>(null);
	const context: ActionBarNewContext = {
		target,
		setTarget: (el) => {
			target.value = el;
		},
	};
	provide(ActionBarNewKey, context);
	return context;
};

/** [Claude] For the bar and <wt-action-bar-new-actions>; `null` without provideActionBarNew above */
export const useActionBarNewContext = (): ActionBarNewContext | null =>
	inject(ActionBarNewKey, null);
