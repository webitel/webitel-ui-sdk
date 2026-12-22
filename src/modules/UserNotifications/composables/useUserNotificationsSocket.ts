import { onMounted, onUnmounted } from 'vue';
import { Client } from 'webitel-sdk';
import eventBus from '../../../scripts/eventBus';
import { useUserNotificationsListStore } from '../stores/userNotificationsListStore';

const { hostname, protocol, origin } = window.location;

const devEndpoint =
	import.meta.env.VITE_WEB_SOCKET_URL ||
	`${new URL(import.meta.env.VITE_API_URL, origin).origin.replace(/^http/, 'ws')}/ws`;

const endpoint =
	import.meta.env.MODE === 'production'
		? `${protocol}//${hostname}/ws`.replace(/^http/, 'ws')
		: devEndpoint;

export const useUserNotificationsSocket = () => {
	const { addIncoming } = useUserNotificationsListStore();
	let client: Client | null = null;

	const showIncoming = (event: {
		id?: string;
		message?: string;
		type?: string;
		timeout?: number;
	}) => {
		eventBus.$emit('notification', {
			type: event.type,
			text: event.message,
			timeout: event.timeout,
		});
		addIncoming(event);
	};

	onMounted(async () => {
		client = new Client({
			endpoint,
			token: localStorage.getItem('access-token') ?? '',
			registerWebDevice: false,
		});
		client.on('show_message', showIncoming);
		await client.connect();
		await client.auth();
	});

	onUnmounted(() => {
		client?.destroy();
		client = null;
	});
};
