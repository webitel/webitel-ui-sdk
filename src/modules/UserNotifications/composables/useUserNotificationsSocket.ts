import { onMounted, onUnmounted } from 'vue';
import { Client } from 'webitel-sdk';
import { useEventBus } from '../../../composables';
import { useUserNotificationsListStore } from '../stores/userNotificationsListStore';

const { host, protocol } = window.location;

const endpoint =
	import.meta.env.MODE === 'production'
		? `${protocol}//${host}/ws`.replace(/^http/, 'ws')
		: import.meta.env.VITE_WEB_SOCKET_URL;

export const useUserNotificationsSocket = () => {
	const eventBus = useEventBus();
	const { addIncoming } = useUserNotificationsListStore();
	const client = new Client({
		endpoint,
		token: localStorage.getItem('access-token') ?? '',
		registerWebDevice: false,
	});

	const showIncoming = (event: {
		id?: string;
		message?: string;
		type?: string;
		timeout?: number;
	}) => {
		eventBus?.$emit('notification', {
			type: event.type,
			text: event.message,
			timeout: event.timeout,
		});
		addIncoming(event);
	};

	client.on('show_message', showIncoming);

	onMounted(async () => {
		await client.connect();
		await client.auth();
	});

	onUnmounted(() => client.destroy());
};
