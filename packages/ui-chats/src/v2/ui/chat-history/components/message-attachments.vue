<template>
  <div
    class="message-attachments"
    :class="{ 'message-attachments--media': attachments.images.length || media.length }"
  >
    <message-image-grid
      v-if="attachments.images.length"
      :cells="attachments.images"
      :sending="isSending"
      :failed="props.failed"
    />

    <template
      v-for="{ key, document, kind, playerSrc } of media"
      :key="key"
    >
      <wt-vidstack-player
        v-if="kind === 'video'"
        class="message-attachments__media"
        :src="toPlayableAttachmentUrl(document.url)"
        :mime="document.mime"
        :title="document.name && stripBidiControls(document.name)"
        :size="ComponentSize.SM"
        countdown-time-mode
        static
        hide-expand
        stretch
      />
      <wt-player
        v-else
        class="message-attachments__media"
        :src="playerSrc"
        :autoplay="false"
        :closable="false"
        countdown-time-mode
        hide-volume-slider
        hide-mute-button
      />
    </template>

    <div
      v-if="attachments.files.length"
      class="message-attachments__files"
    >
      <message-file-card
        v-for="file of attachments.files"
        :key="file.key"
        :file="file"
        :sending="isSending"
        :failure-reason="props.failed ? failureReason : undefined"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChatMessageFailureCode } from '@webitel/chat-web-sdk';
import { WtPlayer, WtVidstackPlayer } from '@webitel/ui-sdk/components';
import { ComponentSize } from '@webitel/ui-sdk/enums';
import { computed } from 'vue';

import { toPlayableAttachmentUrl } from '../../../../shared/scripts/isSafeAttachmentUrl';
import { stripBidiControls } from '../../../../shared/scripts/stripBidiControls';
import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';
import { classifyAttachments } from '../../../scripts/attachments';
import type { ChatMessage } from '../../../types';
import MessageFileCard from './message-file-card.vue';
import MessageImageGrid from './message-image-grid.vue';

const props = defineProps<{
	message: ChatMessage;
	/** the message was not sent: its not-sent tiles and file cards */
	failed?: boolean;
	/** Retry is shown next to it: the not-sent card may say to try again */
	retryable?: boolean;
}>();

const { t } = useChatsV2I18n();

// the SDK's pending message: its attachments are still uploading
const isSending = computed(() => props.message.status === 'sending');

// classifyAttachments already filters; the template re-checks on purpose
const attachments = computed(() =>
	classifyAttachments({
		message: props.message,
		failed: props.failed,
	}),
);

// the bubble already says "Not sent"; the card says what to do (Figma File `type=Error`)
const failureReason = computed(() => {
	const code = props.message.failure?.code ?? ChatMessageFailureCode.SendFailed;
	if (code !== ChatMessageFailureCode.SendFailed) {
		return t(`history.failure.${code}`);
	}
	return t(
		props.retryable ? 'history.fileSendErrorRetry' : 'history.fileSendError',
	);
});

// typed source: with no MIME Vidstack would turn a youtube url into an embed
const media = computed(() =>
	attachments.value.media.map((item) => ({
		...item,
		playerSrc: {
			src: toPlayableAttachmentUrl(item.document.url),
			type: item.document.mime ?? '',
		},
	})),
);
</script>

<style scoped>
/* grid, then players, then files (Figma: media 256 wide, 4px apart) */
.message-attachments {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xs);
}

.message-attachments__media {
  width: 256px;
  max-width: 100%;
}

.message-attachments__files {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xs);
}
</style>
