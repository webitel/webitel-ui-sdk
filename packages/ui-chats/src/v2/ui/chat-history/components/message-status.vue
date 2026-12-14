<template>
  <wt-icon
    class="message-status"
    :class="`message-status--${props.status}`"
    :icon="STATUS_ICONS[props.status]"
    size="sm"
    :aria-label="props.status"
  />
</template>

<script setup lang="ts">
import { WtIcon } from '@webitel/ui-sdk/components';

import type { ChatMessageStatus } from '../../../types';

const props = defineProps<{
	status: ChatMessageStatus;
}>();

/**
 * `sending` and `failed` have no design yet (DES-782): a clock-like icon and
 * a warning stand in until it lands.
 */
const STATUS_ICONS: Record<ChatMessageStatus, string> = {
	sending: 'history',
	failed: 'attention',
	sent: 'tick',
	delivered: 'chat-message-status-read',
	read: 'chat-message-status-read',
};
</script>

<style scoped>
/* wt-icon paints with fill: var(--icon-color) */
.message-status {
  flex-shrink: 0;
  --icon-color: currentColor;
}

.message-status--read {
  --icon-color: var(--info-color);
}

.message-status--failed {
  --icon-color: var(--error-color);
}
</style>
