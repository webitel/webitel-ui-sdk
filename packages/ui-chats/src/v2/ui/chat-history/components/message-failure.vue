<template>
  <div class="message-failure">
    <wt-icon
      class="message-failure__icon"
      icon="attention"
      size="sm"
    />
    <wt-tooltip
      class="message-failure__reason"
      placement="top"
      :disabled="!failure.message"
    >
      <template #activator>
        <span class="typo-body-2-bold">{{ t(`history.failure.${failure.code}`) }}</span>
      </template>
      {{ failure.message }}
    </wt-tooltip>
    <button
      v-if="props.onRetry"
      type="button"
      class="message-failure__retry typo-body-2-bold"
      :class="{ 'message-failure__retry--pending': isRetrying }"
      :disabled="isRetrying"
      :aria-busy="isRetrying"
      @click="retry"
    >
      <wt-icon
        class="message-failure__retry-icon"
        icon="refresh"
        size="sm"
      />
      <span class="message-failure__retry-label">{{ t('history.retry') }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import {
	type ChatMessageFailure,
	ChatMessageFailureCode,
} from '@webitel/chat-web-sdk';
import { WtIcon, WtTooltip } from '@webitel/ui-sdk/components';
import { computed, ref } from 'vue';

import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';
import type { ChatMessage, ChatRetryHandler } from '../../../types';

const props = defineProps<{
	message: ChatMessage;
	/** given only when the operator may retry: Retry shows only with it */
	onRetry?: ChatRetryHandler;
}>();

const { t } = useChatsV2I18n();

// chat-web-sdk sets `failure` on every failed message and reads a code it
// does not know as SendFailed; only the type leaves it optional
const failure = computed<ChatMessageFailure>(
	() =>
		props.message.failure ?? {
			code: ChatMessageFailureCode.SendFailed,
		},
);

const isRetrying = ref(false);

async function retry() {
	const onRetry = props.onRetry;
	if (!onRetry || isRetrying.value) return;

	isRetrying.value = true;
	try {
		await onRetry({
			message: props.message,
		});
	} finally {
		// on reject Retry is enabled again and the error propagates to the app
		isRetrying.value = false;
	}
}
</script>

<style scoped>
.message-failure {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-2xs);
  min-width: 0;
  color: var(--wt-ws-chat-window-colors-message-item-chat-message-agent-error-color);
}

/* wt-icon paints with fill: var(--icon-color) */
.message-failure__icon,
.message-failure__retry-icon {
  flex-shrink: 0;
  --icon-color: currentColor;
}

.message-failure__retry {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-2xs);
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
}

.message-failure__retry-label {
  text-decoration: underline;
}

.message-failure__retry:disabled {
  cursor: default;
}

.message-failure__retry--pending .message-failure__retry-icon {
  animation: message-failure-spin 1s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .message-failure__retry--pending .message-failure__retry-icon {
    animation: none;
  }

  .message-failure__retry--pending {
    opacity: 0.6;
  }
}

@keyframes message-failure-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
