export const PopupAlign = {
	CENTER: 'center',
	LEFT: 'left',
} as const;

export type PopupAlign = (typeof PopupAlign)[keyof typeof PopupAlign];
