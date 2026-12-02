import { IconAction } from '../../enums';
import { tableActionsOrder } from '../wt-action-bar/WtActionBarActionsOrder';
import { WtIconActionIconMappings } from '../wt-icon-action/iconMappings.js';
import type {
	ActionBarNewActionKind,
	ActionBarNewActionsConfig,
	ResolvedActionBarNewAction,
} from './types/ActionBarNew';

/** [Claude] Behaviour bound to the action id. Everything not listed is a plain click button. */
const specialKinds: Partial<Record<IconAction, ActionBarNewActionKind>> = {
	[IconAction.UPLOAD]: 'upload',
	[IconAction.COLUMNS]: 'columns',
	[IconAction.SORT]: 'sort',
};

export const getActionBarNewActionKind = (
	action: IconAction,
): ActionBarNewActionKind => specialKinds[action] ?? 'click';

export const getActionBarNewActionIcon = (
	action: IconAction,
	sortOrder?: unknown,
): string => {
	if (action === IconAction.SORT) {
		return sortOrder === 'desc' ? 'sort-desc' : 'sort-asc';
	}
	return (WtIconActionIconMappings as Record<string, string>)[action];
};

export const getActionBarNewActionHintKey = (action: IconAction): string =>
	`webitelUI.iconAction.hints.${action}`;

/**
 * [Claude] Fixed order of buttons, same on every page.
 * Starts from the old table order; ids missing there go after it, in enum order.
 * TODO: agree the final order with design (DES-804).
 */
export const actionBarNewActionsOrder: IconAction[] = [
	...tableActionsOrder,
	...Object.values(IconAction).filter(
		(action) => !tableActionsOrder.includes(action),
	),
];

/**
 * [Claude] Turns a page config into an ordered list of buttons to render.
 * Pure function: no i18n, no DOM — the component translates `hintKey`.
 */
export const resolveActionBarNewActions = (
	config: ActionBarNewActionsConfig = {},
): ResolvedActionBarNewAction[] => {
	return actionBarNewActionsOrder
		.filter((action) => config[action as keyof ActionBarNewActionsConfig])
		.map((action) => {
			const actionConfig = config[
				action as keyof ActionBarNewActionsConfig
			] as ResolvedActionBarNewAction['config'];
			const kind = getActionBarNewActionKind(action);
			const sortOrder =
				kind === 'sort'
					? (
							actionConfig as {
								order?: unknown;
							}
						).order
					: undefined;

			return {
				id: action,
				kind,
				icon: actionConfig.icon ?? getActionBarNewActionIcon(action, sortOrder),
				hintKey: getActionBarNewActionHintKey(action),
				hintParams:
					kind === 'sort'
						? {
								order: sortOrder,
							}
						: undefined,
				label: actionConfig.label,
				config: actionConfig,
			} as ResolvedActionBarNewAction;
		});
};
