<template>
  <div class="message-attachments">
    <div
      v-if="attachments.images.length"
      class="message-attachments__images"
      :class="{ 'message-attachments__images--single': attachments.images.length === 1 }"
    >
      <template
        v-for="{ key, image } of attachments.images"
        :key="key"
      >
        <!-- never uploaded: a tile in its place, with nothing to open -->
        <div
          v-if="props.failed"
          class="message-attachments__image message-attachments__image--unsent"
          :style="aspectRatio(image)"
        >
          <wt-icon
            icon="preview-tag-image"
            size="lg"
          />
        </div>
        <button
          v-else
          type="button"
          class="message-attachments__image"
          :style="aspectRatio(image)"
          @click="gallery?.open(key)"
        >
          <img
            :src="toSafeAttachmentUrl(image.url)"
            alt=""
            loading="lazy"
          >
        </button>
      </template>
    </div>

    <template
      v-for="{ key, document, kind, playerSrc } of media"
      :key="key"
    >
      <wt-vidstack-player
        v-if="kind === 'video'"
        class="message-attachments__media"
        :src="toPlayableAttachmentUrl(document.url)"
        :mime="document.mime"
        :title="document.name"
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

    <template
      v-for="file of attachments.files"
      :key="file.key"
    >
      <!-- never uploaded: the reason in place of the size, nothing to download -->
      <!-- TODO(WS-145): `docs` tinted red stands in for the design's blocked-file icon, missing from ui-sdk (TECH_DEBT.md) -->
      <div
        v-if="props.failed"
        class="message-attachments__file message-attachments__file--unsent"
      >
        <wt-icon
          class="message-attachments__file-icon"
          icon="docs"
        />
        <span class="message-attachments__file-details">
          <span class="message-attachments__file-name typo-body-2-bold">{{ file.name }}</span>
          <span class="message-attachments__file-error typo-body-2-bold">{{ failureReason }}</span>
        </span>
      </div>
      <a
        v-else
        class="message-attachments__file"
        :href="toSafeAttachmentUrl(file.url)"
        target="_blank"
        rel="noopener noreferrer"
        download
        :title="t('history.download')"
      >
        <wt-icon icon="docs" />
        <span class="message-attachments__file-name typo-body-2">{{ file.name }}</span>
        <span
          v-if="file.size"
          class="message-attachments__file-size typo-caption"
        >{{ prettifyFileSize(file.size) }}</span>
        <wt-icon icon="download" />
      </a>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ChatMessageFailureCode } from '@webitel/chat-web-sdk';
import { WtIcon, WtPlayer, WtVidstackPlayer } from '@webitel/ui-sdk/components';
import { ComponentSize } from '@webitel/ui-sdk/enums';
import { prettifyFileSize } from '@webitel/ui-sdk/scripts';
import { computed, inject } from 'vue';
import {
	toPlayableAttachmentUrl,
	toSafeAttachmentUrl,
} from '../../../../shared/scripts/isSafeAttachmentUrl';
import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';
import {
	classifyAttachments,
	classifyUnsentAttachments,
} from '../../../scripts/attachments';
import type { ChatImage, ChatMessage } from '../../../types';
import { ChatGalleryKey } from '../gallery';

const props = defineProps<{
	message: ChatMessage;
	/** the message was not sent: its not-sent tiles and file cards */
	failed?: boolean;
}>();

const { t } = useChatsV2I18n();
const gallery = inject(ChatGalleryKey, null);

// classifyAttachments already filters; the template re-checks on purpose
const attachments = computed(() =>
	props.failed
		? classifyUnsentAttachments(props.message)
		: classifyAttachments(props.message),
);

const failureReason = computed(() =>
	t(
		`history.failure.${props.message.failure?.code ?? ChatMessageFailureCode.SendFailed}`,
	),
);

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

// Reserve the box before the image loads, so a late load cannot shift the
// scroll position.
const aspectRatio = (image: ChatImage) => ({
	aspectRatio:
		image.width && image.height ? `${image.width} / ${image.height}` : '1 / 1',
});
</script>

<style scoped>
.message-attachments {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.message-attachments__images {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--spacing-3xs);
}

.message-attachments__images--single {
  grid-template-columns: minmax(0, 1fr);
}

.message-attachments__image {
  display: block;
  width: 100%;
  max-height: 320px;
  padding: 0;
  border: 0;
  border-radius: var(--border-radius);
  overflow: hidden;
  cursor: zoom-in;
  background: none;
}

.message-attachments__image--unsent {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: default;
  background: var(--secondary-color);
  /* wt-icon paints with fill: var(--icon-color) */
  --icon-color: var(--icon-disabled-color);
}

.message-attachments__image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.message-attachments__media {
  width: 100%;
}

.message-attachments__file {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-xs);
  border-radius: var(--border-radius);
  color: inherit;
  text-decoration: none;
}

.message-attachments__file-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.message-attachments__file--unsent {
  align-items: flex-start;
}

/* the design's red "blocked file" icon is not in the ui-sdk icon set yet */
.message-attachments__file--unsent .message-attachments__file-icon {
  flex-shrink: 0;
  --icon-color: var(--text-error-color);
}

.message-attachments__file-details {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.message-attachments__file-error {
  color: var(--text-error-color);
}

.message-attachments__file-size {
  color: var(--text-disabled-color);
}
</style>
