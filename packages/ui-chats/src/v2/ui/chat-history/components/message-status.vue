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
import WtIcon from '@webitel/ui-sdk/components/wt-icon/wt-icon.vue';

import type { ChatMessageStatus } from '../../../types';

/** `sent` shows no icon; `failed` has a meta line of its own (message-failure) */
type ShownMessageStatus = Exclude<ChatMessageStatus, 'sent' | 'failed'>;

const props = defineProps<{
	status: ShownMessageStatus;
}>();

/**
 * As in DES-782.
 *
 * TODO(WS-145): the design's `clock` is not in the ui-sdk icon set yet;
 * `history` stands in for it until it is (TECH_DEBT.md).
 */
const STATUS_ICONS: Record<ShownMessageStatus, string> = {
	sending: 'history',
	delivered: 'chat-message-status-sent',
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
</style>
