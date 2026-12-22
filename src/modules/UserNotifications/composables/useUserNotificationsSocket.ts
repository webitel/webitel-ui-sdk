import {
	applyTransform,
	snakeToCamel,
} from '@webitel/api-services/api/transformers';
import { onMounted, onUnmounted } from 'vue';
import { Client } from 'webitel-sdk';
import eventBus from '../../../scripts/eventBus';
import { getNotificationContent } from '../scripts/getNotificationContent';
import { useUserNotificationsListStore } from '../stores/userNotificationsListStore';
import type { UserNotification } from '../types/UserNotifications';

const { host, protocol } = window.location;

const endpoint =
	import.meta.env.MODE === 'production'
		? `${protocol}//${host}/ws`.replace(/^http/, 'ws')
		: import.meta.env.VITE_WEB_SOCKET_URL;

export const useUserNotificationsSocket = () => {
	const { addIncoming } = useUserNotificationsListStore();
	let client: Client | null = null;

	const showIncoming = (event: unknown) => {
		const notification: UserNotification & {
			timeout?: number;
		} = applyTransform(event, [
			snakeToCamel(),
		]);
		eventBus.$emit('notification', {
			type: notification.type,
			text: getNotificationContent(notification).text,
			timeout: notification.timeout,
		});
		addIncoming(notification);
	};

	onMounted(async () => {
		client = new Client({
			endpoint,
			token: localStorage.getItem('access-token') ?? '',
			registerWebDevice: false,
		});
		client.on('show_message', showIncoming);
		try {
			await client.connect();
			await client?.auth();
		} catch (err) {
			console.error(err);
		}
	});

	onUnmounted(() => {
		client?.destroy();
		client = null;
	});
};
