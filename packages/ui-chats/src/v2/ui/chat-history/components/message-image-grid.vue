<template>
  <div
    class="message-image-grid"
    :class="`message-image-grid--${layout.variant}`"
    data-test="chat-image-grid"
  >
    <component
      :is="canOpen(cell) ? 'button' : 'div'"
      v-for="(cell, index) of visibleCells"
      :key="cell.key"
      :type="canOpen(cell) ? 'button' : undefined"
      :aria-label="canOpen(cell) ? t('history.openImage') : undefined"
      class="message-image-grid__cell"
      :class="{
        'message-image-grid__cell--unsent': props.failed,
        'message-image-grid__cell--sending': isSending,
      }"
      data-test="chat-image-cell"
      @click="canOpen(cell) && gallery?.open(cell.key)"
    >
      <!-- never uploaded: a tile in its place, with nothing to open -->
      <wt-icon
        v-if="props.failed"
        icon="preview-tag-image"
        :size="layout.variant === 'trio' ? ComponentSize.MD : ComponentSize.LG"
      />
      <template v-else>
        <img
          class="message-image-grid__image"
          :src="toSafeAttachmentUrl(cell.image.url)"
          alt=""
          loading="lazy"
        >
        <wt-chip
          v-if="cell.isGif"
          class="message-image-grid__gif"
          color="secondary"
        >
          GIF
        </wt-chip>
        <!-- AC_30.01.05: an upload in flight is a blurred preview and a spinner -->
        <span
          v-if="isSending"
          class="message-image-grid__overlay"
          data-test="chat-attachment-sending"
        >
          <wt-loader size="sm" />
        </span>
      </template>
      <span
        v-if="index === visibleCells.length - 1 && layout.hiddenCount"
        class="message-image-grid__overlay message-image-grid__hidden-count typo-heading-4"
        data-test="chat-image-hidden-count"
      >+{{ layout.hiddenCount }}</span>
    </component>
  </div>
</template>

<script setup lang="ts">
import WtChip from '@webitel/ui-sdk/components/wt-chip/wt-chip.vue';
import WtIcon from '@webitel/ui-sdk/components/wt-icon/wt-icon.vue';
import WtLoader from '@webitel/ui-sdk/components/wt-loader/wt-loader.vue';
import { ComponentSize } from '@webitel/ui-sdk/enums';
import { computed, inject } from 'vue';

import { toSafeAttachmentUrl } from '../../../../shared/scripts/isSafeAttachmentUrl';
import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';
import {
	type ChatImageCell,
	getImageGridLayout,
	isLocalPreviewUrl,
} from '../../../scripts/attachments';
import { ChatGalleryKey } from '../gallery';

const props = defineProps<{
	cells: ChatImageCell[];
	/** still uploading: blurred, with a spinner, nothing to open */
	sending?: boolean;
	/** not sent: grey tiles, nothing to open */
	failed?: boolean;
}>();

const { t } = useChatsV2I18n();
const gallery = inject(ChatGalleryKey, null);

const layout = computed(() =>
	getImageGridLayout({
		count: props.cells.length,
	}),
);

const visibleCells = computed(() =>
	props.cells.slice(0, layout.value.visibleCount),
);

// failed wins: a failed message may still hold its upload's blob: URL
const isSending = computed(() => props.sending && !props.failed);

// a local preview is not in the gallery: the SDK revokes it once the
// server's copy arrives, even after the send succeeds
const canOpen = (cell: ChatImageCell): boolean =>
	!props.failed && !isSending.value && !isLocalPreviewUrl(cell.image.url);
</script>

<style scoped>
/* Figma `Img` set: 256 wide, 1px gaps, every cell cover-cropped with radius 8 */
.message-image-grid {
  display: grid;
  gap: 1px;
  width: 256px;
  max-width: 100%;
}

.message-image-grid--single {
  aspect-ratio: 256 / 192;
}

.message-image-grid--pair {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  aspect-ratio: 256 / 96;
}

/* one 170×128 cell, then 85×64 over 85×63 */
.message-image-grid--trio {
  grid-template-columns: minmax(0, 170fr) minmax(0, 85fr);
  grid-template-rows: minmax(0, 64fr) minmax(0, 63fr);
  aspect-ratio: 256 / 128;
}

.message-image-grid--trio .message-image-grid__cell:first-child {
  grid-row: span 2;
}

.message-image-grid__cell {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 0;
  padding: 0;
  border: 0;
  /* the design's media radius, the SM player's (8px) */
  border-radius: var(--p-player-wrapper-sm-border-radius);
  overflow: hidden;
  background: var(--secondary-color);
  color: inherit;
}

button.message-image-grid__cell {
  cursor: zoom-in;
}

.message-image-grid__cell--unsent {
  /* wt-icon paints with fill: var(--icon-color) */
  --icon-color: var(--icon-disabled-color);
}

.message-image-grid__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.message-image-grid__cell--sending .message-image-grid__image {
  filter: blur(20px);
}

.message-image-grid__gif {
  position: absolute;
  bottom: var(--spacing-xs);
  left: var(--spacing-xs);
}

.message-image-grid__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.message-image-grid__hidden-count {
  background: rgba(0, 0, 0, 0.5);
  color: var(--text-on-brand-color);
}
</style>
