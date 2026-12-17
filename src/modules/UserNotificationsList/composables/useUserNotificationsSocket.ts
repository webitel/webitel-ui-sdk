import { onMounted, onUnmounted } from 'vue';
import { Client } from 'webitel-sdk';
import { useUserNotificationsListStore } from '../stores/userNotificationsListStore';

export const useUserNotificationsSocket = (endpoint: string) => {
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
