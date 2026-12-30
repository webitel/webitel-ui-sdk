import type { ApiUserWarning } from '@webitel/api-services/gen/models';
import { defineStore } from 'pinia';
import { ref } from 'vue';
import eventBus from '../../../scripts/eventBus';
import { getUserWarnings } from '../api/UserNotifications';
import { USER_NOTIFICATION_CONFIGS_MAP } from '../maps/userNotificationConfigsMap';
import { getWarningText } from '../scripts/getWarningText';
import type { NotificationsType } from '../types/UserNotifications';

const STORAGE_KEY = 'usersWithShownNotifications';
const NOTIFICATION_DURATION_SEC = 20;

export const createUserNotificationsStore = () => {
	const namespace = 'userNotifications';

	const store = defineStore(namespace, () => {
		const notifications = ref<NotificationsType[]>([]);

		const getStoredUsers = (): string[] => {
			const stored = localStorage.getItem(STORAGE_KEY);
			return stored ? JSON.parse(stored) : [];
		};

		const isShownUserNotifications = (userId: string): boolean =>
			getStoredUsers().includes(userId);

		const setShownUserNotifications = (userId: string) => {
			const shown = getStoredUsers();
			localStorage.setItem(
				STORAGE_KEY,
				JSON.stringify([
					...new Set([
						...shown,
						userId,
					]),
				]),
			);
		};

		const clearShownUserNotifications = (userIds: string | string[]) => {
			const idsToRemove = Array.isArray(userIds)
				? userIds
				: [
						userIds,
					];

			const shown = getStoredUsers().filter(
				(id: string) => !idsToRemove.includes(id),
			);

			localStorage.setItem(STORAGE_KEY, JSON.stringify(shown));
		};

		const fetchNotifications = async (): Promise<ApiUserWarning[]> => {
			const response = await getUserWarnings();
			return (response?.warnings as ApiUserWarning[]) ?? [];
		};

		const mapNotifications = (array: ApiUserWarning[]) => {
			return array
				.map((warning) => {
					if (!warning.id) return null;
					const map = USER_NOTIFICATION_CONFIGS_MAP.get(warning.id);
					if (!map) return null;
					return map(warning);
				})
				.filter(Boolean) as NotificationsType[];
		};

		const emitNotification = (notification: NotificationsType) => {
			setTimeout(
				() =>
					eventBus.$emit('notification', {
						type: notification.type,
						text: getWarningText(notification),
						timeout: NOTIFICATION_DURATION_SEC,
					}),
				100,
			);
		};

		const showNotifications = async (userId: string): Promise<boolean> => {
			if (isShownUserNotifications(userId)) return false;

			const apiNotifications = await fetchNotifications();
			notifications.value = mapNotifications(apiNotifications);

			if (!notifications.value?.length) return false;

			notifications.value.forEach((notification) => {
				emitNotification(notification);
			});

			setShownUserNotifications(userId);
			return true;
		};

		return {
			showNotifications,
			clearShownUserNotifications,
		};
	});

	return store;
};
