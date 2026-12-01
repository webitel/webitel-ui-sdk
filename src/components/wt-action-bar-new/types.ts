import type { Component, MaybeRefOrGetter } from 'vue';

import type { IconAction } from '../../../enums';
import type { SortOrder } from '../../../scripts/sortQueryAdapters';

/**
 * [Claude] One tab (activity) of the layout. Shape matches `wt-tabs` tabs,
 * so a parent can swap `wt-tabs` for `wt-action-bar-new` 1:1.
 */
export interface ActionBarNewTab {
	value: string;
	text: string;
	icon?: string;
	badge?: string | number;
	disabled?: boolean;
	[key: string]: unknown;
}

/**
 * [Claude] Fields every action may set. Icon and label come from the registry by action id;
 * `icon` / `label` here are explicit overrides — use them only when a page really needs it.
 */
interface ActionBarNewActionOverrides {
	icon?: string;
	label?: string;
	disabled?: boolean;
}

export interface ActionBarNewClickActionConfig
	extends ActionBarNewActionOverrides {
	onClick: () => void;
	loading?: boolean;
	badge?: string;
	/** [Claude] small dot on the button, e.g. filters are applied */
	indicator?: boolean;
	/** [Claude] "on" state for toggles (filters, side panel) → `aria-pressed` */
	active?: boolean;
}

export interface ActionBarNewUploadActionConfig
	extends ActionBarNewActionOverrides {
	onFiles: (files: File[]) => void;
	accept?: string;
	loading?: boolean;
}

export interface ActionBarNewColumnHeader {
	value: string;
	show: boolean;
	text?: string;
	locale?: string | string[];
}

export interface ActionBarNewColumnsActionConfig
	extends ActionBarNewActionOverrides {
	headers: ActionBarNewColumnHeader[];
	staticHeaders?: string[];
	enableSearch?: boolean;
	onChange: (headers: ActionBarNewColumnHeader[]) => void;
}

export interface ActionBarNewSortActionConfig
	extends ActionBarNewActionOverrides {
	order: SortOrder;
	onClick: () => void;
}

/** [Claude] Actions whose behaviour differs from a plain click button */
type ActionBarNewSpecialAction =
	| typeof IconAction.UPLOAD
	| typeof IconAction.COLUMNS
	| typeof IconAction.SORT;

/**
 * [Claude] Map "action id → runtime config". A key present = the button is shown.
 * Order of buttons is fixed by the component, not by the order of keys.
 */
export type ActionBarNewActionsConfig = {
	[K in Exclude<
		IconAction,
		ActionBarNewSpecialAction
	>]?: ActionBarNewClickActionConfig;
} & {
	[IconAction.UPLOAD]?: ActionBarNewUploadActionConfig;
	[IconAction.COLUMNS]?: ActionBarNewColumnsActionConfig;
	[IconAction.SORT]?: ActionBarNewSortActionConfig;
};

/**
 * [Claude] Escape hatch for actions outside `IconAction` (e.g. global state switchers).
 * If the same custom action shows up on 2+ pages, move it into `IconAction`.
 */
export interface ActionBarNewCustomAction {
	id: string;
	component: Component;
	props?: Record<string, unknown>;
}

export interface UseActionBarNewOptions {
	actions?: MaybeRefOrGetter<ActionBarNewActionsConfig>;
	custom?: MaybeRefOrGetter<ActionBarNewCustomAction[]>;
	/** [Claude] temporary: search component rendered as is, until collapsible search exists */
	search?: MaybeRefOrGetter<ActionBarNewCustomAction | null>;
}

export type ActionBarNewActionKind = 'click' | 'upload' | 'columns' | 'sort';

interface ResolvedActionBase {
	id: IconAction;
	icon: string;
	/** [Claude] i18n key + params; ignored when `label` override is set */
	hintKey: string;
	hintParams?: Record<string, unknown>;
	label?: string;
}

export type ResolvedActionBarNewAction =
	| (ResolvedActionBase & {
			kind: 'click';
			config: ActionBarNewClickActionConfig;
	  })
	| (ResolvedActionBase & {
			kind: 'upload';
			config: ActionBarNewUploadActionConfig;
	  })
	| (ResolvedActionBase & {
			kind: 'columns';
			config: ActionBarNewColumnsActionConfig;
	  })
	| (ResolvedActionBase & {
			kind: 'sort';
			config: ActionBarNewSortActionConfig;
	  });
