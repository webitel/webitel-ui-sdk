import { onMounted, onUnmounted } from 'vue';
import { Client } from 'webitel-sdk';
import { useUserNotificationsListStore } from '../stores/userNotificationsListStore';

const { hostname, protocol } = window.location;

const endpoint =
	import.meta.env.MODE === 'production'
		? `${protocol}//${hostname}/ws`.replace(/^http/, 'ws')
		: import.meta.env.VITE_WEB_SOCKET_URL;

export const useUserNotificationsSocket = () => {
	const { addIncoming } = useUserNotificationsListStore();
	let client: Client | null = null;

	onMounted(async () => {
		client = new Client({
			endpoint,
			token: localStorage.getItem('access-token') ?? '',
			registerWebDevice: false,
		});
		client.on('show_message', addIncoming);
		await client.connect();
		await client.auth();
	});

	onUnmounted(() => {
		client?.destroy();
		client = null;
	});
};
