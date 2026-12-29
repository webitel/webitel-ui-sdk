import type { UserNotification } from '../types/UserNotification';
import { getLocalizedNotification } from './getLocalizedNotification';

export const isMatchingSearch = (
	notification: UserNotification,
	search: string,
) => {
	if (!notification.warningId) return true;

	const { title, text } = getLocalizedNotification(notification);
	return [
		title,
		text,
	].some((value) => value?.toLowerCase().includes(search.toLowerCase()));
};
