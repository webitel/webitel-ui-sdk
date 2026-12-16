<template>
  <wt-toast
    position="top-right"
    @message-click="handleMessageClick"
  />
</template>

<script setup>
import { useToast } from 'primevue/usetoast';
import { inject, onUnmounted } from 'vue';
import defaultEventBus from '../../scripts/eventBus.js';
import { TypeToSeverityMap } from '../wt-toast/types';
import WtToast from '../wt-toast/wt-toast.vue';

defineOptions({
	name: 'WtNotificationsBar',
});

const DEFAULT_NOTIFICATION_LIFE_MS = 4000;
const CLICKABLE_MESSAGE_CLASS = 'wt-toast-message--clickable';

const injectedEventBus = inject('$eventBus', null);

const activeEventBus = injectedEventBus ?? defaultEventBus;

const toast = useToast();

function showNotification({ type, text, timeout, onClick }) {
	toast.add({
		severity: TypeToSeverityMap[type],
		detail: text,
		life: timeout != null ? timeout * 1000 : DEFAULT_NOTIFICATION_LIFE_MS,
		...(onClick && {
			onClick,
			styleClass: CLICKABLE_MESSAGE_CLASS,
		}),
	});
}

function handleMessageClick({ originalEvent, message }) {
	if (!message.onClick) return;
	// the close button sits inside the message, so its click bubbles up here too
	if (originalEvent?.target?.closest?.('.p-toast-close-button')) return;

	toast.remove(message);
	message.onClick();
}

activeEventBus.$on('notification', showNotification);

onUnmounted(() => {
	activeEventBus.$off('notification', showNotification);
});
</script>
