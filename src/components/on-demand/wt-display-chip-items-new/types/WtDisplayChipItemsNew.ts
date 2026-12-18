/**
 * What wt-display-chip-items-new needs of a hidden value. A value may carry
 * more fields (the record it stands for): the component is generic over the
 * value type, so `select` gives the picked value back typed, whole
 */
export interface WtDisplayChipItemsNewItem {
	id?: string | number;
	name: string;
	/** in the menu: the action on this value is unavailable */
	disabled?: boolean;
}
