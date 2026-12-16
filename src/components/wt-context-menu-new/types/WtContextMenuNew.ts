/**
 * What wt-context-menu-new needs of an option. An option may carry more fields
 * (an icon, a value, the item it stands for): the menu is generic over its
 * option type, so its `option` slot and `click` event get them typed
 */
export interface WtContextMenuNewOption {
	text: string;
	/** an unavailable action stays in the menu, greyed out */
	disabled?: boolean;
}
