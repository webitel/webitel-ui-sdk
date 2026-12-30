<template>
  <div
    class="chat-message"
    :class="{ 'chat-message--outgoing': isOutgoing }"
  >
    <wt-avatar
      v-tooltip.top="{ value: authorName, disabled: !authorName }"
      class="chat-message__avatar"
      size="sm"
      :src="avatarUrl"
      :username="authorName"
      :bot="isBot"
    />
    <div class="chat-message__bubble">
      <p
        v-if="props.message.deleted"
        class="chat-message__placeholder typo-body-1"
      >
        {{ t('history.deletedMessage') }}
      </p>
      <template v-else>
        <message-attachments
          v-if="withAttachments"
          :message="props.message"
          :failed="isFailed"
          :retryable="canRetry"
        />
        <message-text
          v-if="props.message.body"
          :text="props.message.body"
        />
        <p
          v-else-if="!withAttachments"
          class="chat-message__placeholder typo-body-1"
        >
          {{ t('history.unsupportedMessage') }}
        </p>
      </template>
      <div class="chat-message__meta typo-body-2">
        <!-- the error and Retry take the place of the time and ticks -->
        <message-failure
          v-if="isFailed"
          :message="props.message"
          :on-retry="canRetry ? props.onRetry : undefined"
        />
        <template v-else>
          <span
            v-if="isEdited"
            class="chat-message__edited"
          >{{ t('history.edited') }}</span>
          <message-status
            v-if="shownStatus"
            :status="shownStatus"
          />
          <span v-if="time">{{ time }}</span>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { canRetryMessage } from '@webitel/chat-web-sdk';
import { WtAvatar } from '@webitel/ui-sdk/components';
import { computed } from 'vue';

import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';
import { hasAttachments } from '../../../scripts/attachments';
import { formatMessageTime } from '../../../scripts/formatDate';
import { getMessageSender } from '../../../scripts/getMessageSender';
import { getMessageStatus } from '../../../scripts/getMessageStatus';
import { isBotMessage } from '../../../scripts/isBotMessage';
import { isOutgoingMessage } from '../../../scripts/isOutgoingMessage';
import { participantName } from '../../../scripts/resolveSystemNotice';
import {
	type ChatHistoryThread,
	type ChatMessage,
	ChatPerspective,
	type ChatReadStates,
	type ChatRetryHandler,
	ChatThreadMode,
	type ResolveAvatarUrl,
} from '../../../types';
import MessageAttachments from './message-attachments.vue';
import MessageFailure from './message-failure.vue';
import MessageStatus from './message-status.vue';
import MessageText from './message-text.vue';

const props = defineProps<{
	message: ChatMessage;
	thread: ChatHistoryThread;
	selfMemberId: string;
	perspective?: ChatPerspective;
	readStates: ChatReadStates;
	mode: ChatThreadMode;
	onRetry?: ChatRetryHandler;
	resolveAvatarUrl?: ResolveAvatarUrl;
	timeZone?: string;
}>();

const { t } = useChatsV2I18n();

const isOutgoing = computed(() =>
	isOutgoingMessage({
		message: props.message,
		thread: props.thread,
		selfMemberId: props.selfMemberId,
		perspective: props.perspective,
	}),
);

const sender = computed(() =>
	getMessageSender({
		message: props.message,
		thread: props.thread,
		selfMemberId: props.selfMemberId,
	}),
);

const authorName = computed(() => participantName(sender.value));

const isBot = computed(() =>
	isBotMessage({
		message: props.message,
		thread: props.thread,
		selfMemberId: props.selfMemberId,
	}),
);

const avatarUrl = computed(() =>
	sender.value ? props.resolveAvatarUrl?.(sender.value) : undefined,
);

const withAttachments = computed(() => hasAttachments(props.message));

const time = computed(() => {
	const { createdAt } = props.message;
	return createdAt > 0 ? formatMessageTime(createdAt, props.timeZone) : '';
});

// the SDK keeps `editedAt` only for a message that was edited
const isEdited = computed(
	() => !props.message.deleted && props.message.editedAt !== undefined,
);

const status = computed(() =>
	getMessageStatus(props.message, {
		thread: props.thread,
		readStates: props.readStates,
		selfMemberId: props.selfMemberId,
		perspective: props.perspective,
	}),
);

// only the own messages of the one using the UI carry a status, so only theirs can fail
const isFailed = computed(() => status.value === 'failed');

// `sent` shows no icon; `failed` shows message-failure instead
const shownStatus = computed(() => {
	const value = status.value;
	return value === 'sent' || value === 'failed' ? null : value;
});

// `isFailed` makes it the operator's own; the SDK says whether
// `timeline.retry` takes it (an interactive message, say, it does not)
const canRetry = computed(
	() =>
		isFailed.value &&
		canRetryMessage(props.message) &&
		!!props.onRetry &&
		props.mode === ChatThreadMode.Active,
);
</script>

<style scoped>
.chat-message {
  --chat-message-tail-size: 8px;

  display: flex;
  align-items: flex-start;
  gap: var(--wt-ws-chat-window-sizes-message-item-gap);
  padding: var(--wt-ws-chat-window-sizes-message-item-padding-y) var(--wt-ws-chat-window-sizes-message-item-padding-x);
}

.chat-message--outgoing {
  flex-direction: row-reverse;
}

.chat-message__avatar {
  flex-shrink: 0;
}

.chat-message__bubble {
  display: flex;
  flex-direction: column;
  gap: var(--wt-ws-chat-window-sizes-message-item-chat-message-gap);
  position: relative;
  max-width: 70%;
  min-width: 0;
  padding: var(--wt-ws-chat-window-sizes-message-item-chat-message-padding-y) var(--wt-ws-chat-window-sizes-message-item-chat-message-padding-x);
  border-radius: var(--wt-ws-chat-window-sizes-message-item-chat-message-border-radius);
  background: var(--chat-message-bubble-background);
  color: var(--wt-ws-chat-window-colors-message-item-chat-message-client-color);
  --chat-message-bubble-background: var(--wt-ws-chat-window-colors-message-item-chat-message-client-background);
}

/* images and players set the bubble's width; the text wraps under them */
.chat-message__bubble:has(.message-attachments--media) {
  max-width: min(70%, calc(256px + 2 * var(--wt-ws-chat-window-sizes-message-item-chat-message-padding-x)));
}

/* the corner next to the avatar is square and carries an 8px tail, as in DES-730 */
.chat-message:not(.chat-message--outgoing) .chat-message__bubble {
  margin-left: var(--chat-message-tail-size);
  border-top-left-radius: 0;
}

.chat-message--outgoing .chat-message__bubble {
  margin-right: var(--chat-message-tail-size);
  border-top-right-radius: 0;
  --chat-message-bubble-background: var(--wt-ws-chat-window-colors-message-item-chat-message-agent-background);
  color: var(--wt-ws-chat-window-colors-message-item-chat-message-agent-color);
}

/* the tail is the bubble colour left over once a circle is cut out of the
   square beside the bubble's square corner */
.chat-message__bubble::before {
  position: absolute;
  top: 0;
  width: var(--chat-message-tail-size);
  height: var(--chat-message-tail-size);
  content: '';
}

.chat-message:not(.chat-message--outgoing) .chat-message__bubble::before {
  right: 100%;
  background: radial-gradient(circle 7.333px at 0.667px 7.333px, transparent 7.2px, var(--chat-message-bubble-background) 7.45px);
}

.chat-message--outgoing .chat-message__bubble::before {
  left: 100%;
  background: radial-gradient(circle 7.333px at 7.333px 7.333px, transparent 7.2px, var(--chat-message-bubble-background) 7.45px);
}

.chat-message__placeholder {
  margin: 0;
  font-style: italic;
  opacity: 0.7;
}

.chat-message__meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--spacing-2xs);
}
</style>
