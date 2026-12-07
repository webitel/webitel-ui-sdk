import { useMutationObserver } from '@vueuse/core';
import { onMounted, type Ref } from 'vue';

import type { IconAction } from '../../enums';
import { tableActionsOrder } from '../wt-action-bar/WtActionBarActionsOrder';

/**
 * [Claude] CSS `order` for one item of the actions block: position in the old `wt-action-bar`
 * order (`tableActionsOrder`), 1..N. Anything not in it (search, switchers, custom) → 0,
 * goes first in template order, like in the old bar.
 */
export const getActionBarNewItemOrder = (
	action: string | null | undefined,
): number => tableActionsOrder.indexOf(action as IconAction) + 1;

/** [Claude] `data-action` of an item: on itself (wt-icon-action) or inside (wt-badge > wt-icon-action) */
const getItemAction = (el: Element): string | null | undefined =>
	el.getAttribute('data-action') ??
	el.querySelector('[data-action]')?.getAttribute('data-action');

/**
 * [Claude] Same order of actions on every page, whatever the template order is:
 * every item of the actions block gets CSS `order`.
 * Actions are teleported in by tabs (the bar is not re-rendered) → watch the DOM.
 */
export const useActionBarNewOrder = (
	actionsBlock: Readonly<Ref<HTMLElement | null>>,
): void => {
	const applyOrder = () => {
		Array.from(actionsBlock.value?.children ?? []).forEach((child) => {
			const el = child as HTMLElement;
			const order = String(getActionBarNewItemOrder(getItemAction(el)));
			if (el.style.order !== order) el.style.order = order;
		});
	};

	useMutationObserver(actionsBlock, applyOrder, {
		childList: true,
		subtree: true,
	});
	onMounted(applyOrder);
};
