import type { UserNotification } from '../types/UserNotification';
import { getLocalizedNotification } from './getLocalizedNotification';

export const isMatchingSearch = (
	notification: UserNotification,
	search: string,
) => {
	if (!notification.warningId) return true;

	const { title, text } = getLocalizedNotification(notification);
	const parts = search.toLowerCase().split('*');
	return [
		title,
		text,
	].some((value) => parts.every((part) => value?.toLowerCase().includes(part)));
};
