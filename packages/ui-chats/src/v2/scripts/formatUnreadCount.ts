/** Most digits the scroll button's badge shows (Figma 16286:102312). */
const MAX_SHOWN_UNREAD = 99;

/** "1" … "99", then "99+"; nothing for 0 or no count. */
export const formatUnreadCount = (count?: number): string | null => {
	if (!count || count < 1) return null;
	return count > MAX_SHOWN_UNREAD ? `${MAX_SHOWN_UNREAD}+` : String(count);
};
