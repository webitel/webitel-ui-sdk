import { inject, onScopeDispose } from 'vue';

import { ActionBarNewKey } from './actionBarNewContext';
import type { UseActionBarNewOptions } from './types/ActionBarNew';

export { provideActionBarNew } from './actionBarNewContext';

/**
 * [Claude] Called by a child tab to put its actions into the nearest `wt-action-bar-new`.
 * Options may be refs/getters — the toolbar reads them reactively.
 * Actions are removed automatically when the calling component unmounts.
 */
export const useActionBarNew = (options: UseActionBarNewOptions): void => {
	const context = inject(ActionBarNewKey, null);

	if (!context) {
		if (import.meta.env?.DEV) {
			console.warn(
				'[useActionBarNew] no provideActionBarNew() found above this component, actions are ignored',
			);
		}
		return;
	}

	const owner = Symbol('action-bar-new-owner');
	context.register(owner, options);

	onScopeDispose(() => context.unregister(owner));
};
