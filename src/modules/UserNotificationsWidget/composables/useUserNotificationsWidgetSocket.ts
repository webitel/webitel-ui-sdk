import { onMounted, onUnmounted } from 'vue';
import { Client } from 'webitel-sdk';
import { useEventBus } from '../../../composables';
import { useUserNotificationsWidgetStore } from '../stores/userNotificationsWidgetStore';

const { host, protocol } = window.location;

const endpoint =
	import.meta.env.MODE === 'production'
		? `${protocol}//${host}/ws`.replace(/^http/, 'ws')
		: import.meta.env.VITE_WEB_SOCKET_URL;

export const useUserNotificationsWidgetSocket = () => {
	const eventBus = useEventBus();
	const { addIncoming } = useUserNotificationsWidgetStore();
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
