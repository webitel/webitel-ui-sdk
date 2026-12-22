<template>
  <div
    :class="{ 'user-notification-item--unread': isUnread }"
    class="user-notification-item"
    @click="emit('click', $event)"
  >
    <div
      :class="`user-notification-item__toast--${color}`"
      class="user-notification-item__toast"
    >
      <wt-icon :icon="icon" />
      <div class="user-notification-item__text">
        <p class="typo-body-1-bold">{{ $t(content.titleKey, 1) }}</p>
        <p class="typo-body-1">
          {{ content.text }}
        </p>
      </div>
      <wt-badge
        v-if="isUnread"
        color-variable="success-color"
        class="user-notification-item__badge"
      />
    </div>
    <wt-datetime-text
      v-if="notification.createdAt"
      :datetime="notification.createdAt"
      class="user-notification-item__date typo-body-2"
    />
  </div>
</template>

<script setup lang="ts">
import { EngineUserNotificationType } from '@webitel/api-services/gen/models';
import { computed } from 'vue';
import { TypeToSeverityMap } from '../../../../components/wt-toast/types';
import { MessageColor } from '../../../../enums';
import { TypeToIconMap } from '../../maps/typeToIconMap';
import { getNotificationContent } from '../../scripts/getNotificationContent';
import type { UserNotification } from '../../types/UserNotifications';
import './user-notification-item-tokens.css';

const props = defineProps<{
	notification: UserNotification;
}>();

const emit = defineEmits([
	'click',
]);

const content = computed(() => getNotificationContent(props.notification));

const isUnread = computed(() => !props.notification.readAt);

const color = computed(
	() =>
		TypeToSeverityMap[
			props.notification.type as keyof typeof TypeToSeverityMap
		] ?? MessageColor.INFO,
);

const icon = computed(
	() =>
		TypeToIconMap[
			props.notification.type ?? EngineUserNotificationType.Unspecified
		],
);
</script>

<style scoped>
.user-notification-item {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.user-notification-item--unread {
  cursor: pointer;
}

.user-notification-item__toast {
  --icon-color: currentColor;
  position: relative;
  display: flex;
  gap: var(--user-notification-item-gap);
  padding: var(--user-notification-item-padding);
  border-radius: var(--user-notification-item-border-radius);
}

.user-notification-item__toast--info {
  background: var(--user-notification-item-info-background);
  color: var(--user-notification-item-info-color);
}

.user-notification-item__toast--success {
  background: var(--user-notification-item-success-background);
  color: var(--user-notification-item-success-color);
}

.user-notification-item__toast--warn {
  background: var(--user-notification-item-warn-background);
  color: var(--user-notification-item-warn-color);
}

.user-notification-item__toast--error {
  background: var(--user-notification-item-error-background);
  color: var(--user-notification-item-error-color);
}

.user-notification-item__text {
  flex: 1;
  min-width: 0;
  word-break: break-word;
}

.user-notification-item__badge {
  position: absolute;
  top: var(--user-notification-item-badge-offset);
  right: var(--user-notification-item-badge-offset);
}

.user-notification-item__date {
  align-self: flex-end;
  color: var(--user-notification-item-date-color);
}
</style>
