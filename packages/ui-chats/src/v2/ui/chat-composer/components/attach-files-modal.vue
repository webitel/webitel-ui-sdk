<template>
  <teleport to="body">
    <wt-popup
      class="attach-files-modal"
      :size="ComponentSize.SM"
      data-test="chat-attach-modal"
      @close="emit('close')"
    >
      <template #title>
        {{ t('composer.attach') }}
      </template>

      <template #main>
        <div class="attach-files-modal__main">
          <wt-label class="attach-files-modal__label">
            {{ t('attach.selected', { count: items.length }) }}
          </wt-label>

          <ul
            v-if="props.kind === 'media'"
            class="attach-files-modal__grid wt-scrollbar"
            :class="{ 'attach-files-modal__grid--single': items.length === 1 }"
          >
            <li
              v-for="(item, index) of items"
              :key="item.key"
              class="attach-files-modal__cell"
              :class="`attach-files-modal__cell--${cellSpan({ index, count: items.length })}`"
              data-test="chat-attach-item"
            >
              <attach-preview
                class="attach-files-modal__cell-preview"
                :item="item"
                :icon-size="ComponentSize.LG"
                @loaded="markLoaded"
              />
              <span
                v-if="item.duration !== undefined"
                class="attach-files-modal__duration typo-caption"
                data-test="chat-attach-duration"
              >{{ convertDuration(item.duration, { alwaysShowHours: false }) }}</span>
              <wt-icon-btn
                class="attach-files-modal__cell-remove"
                icon="close"
                size="sm"
                :color="IconColor.ON_DARK"
                :title="$t('reusable.delete')"
                :aria-label="$t('reusable.delete')"
                data-test="chat-attach-remove"
                @click="remove(item)"
              />
            </li>
          </ul>

          <ul
            v-else
            class="attach-files-modal__list wt-scrollbar"
          >
            <li
              v-for="item of items"
              :key="item.key"
              class="attach-files-modal__row"
              data-test="chat-attach-item"
            >
              <attach-preview
                class="attach-files-modal__row-preview"
                :class="{ 'attach-files-modal__row-preview--thumb': item.preview }"
                :item="item"
                :icon-size="ComponentSize.XL"
                @loaded="markLoaded"
              />
              <span class="attach-files-modal__row-details">
                <span class="attach-files-modal__row-name typo-body-2-bold">{{ item.file.name }}</span>
                <span class="attach-files-modal__row-meta typo-body-2">{{ fileMeta(item.file) }}</span>
              </span>
              <wt-icon-btn
                icon="bucket"
                :title="$t('reusable.delete')"
                :aria-label="$t('reusable.delete')"
                data-test="chat-attach-remove"
                @click="remove(item)"
              />
            </li>
          </ul>

          <wt-textarea
            ref="caption-field"
            v-model="captionText"
            class="attach-files-modal__caption"
            :placeholder="captionPlaceholder"
            autoresize
            :submit-on-enter="props.submitOnEnter"
            data-test="chat-attach-caption"
            @enter="send"
          />
        </div>
      </template>

      <template #actions>
        <wt-button
          :color="ButtonColor.PRIMARY"
          data-test="chat-attach-send"
          @click="send"
        >
          {{ $t('reusable.send') }}
        </wt-button>
        <wt-button
          :color="ButtonColor.SECONDARY"
          data-test="chat-attach-cancel"
          @click="emit('close')"
        >
          {{ $t('reusable.cancel') }}
        </wt-button>
      </template>
    </wt-popup>
  </teleport>
</template>

<script setup lang="ts">
import { useEventListener } from '@vueuse/core';
import WtButton from '@webitel/ui-sdk/components/wt-button/wt-button.vue';
import WtIconBtn from '@webitel/ui-sdk/components/wt-icon-btn/wt-icon-btn.vue';
import WtLabel from '@webitel/ui-sdk/components/wt-label/wt-label.vue';
import WtPopup from '@webitel/ui-sdk/components/wt-popup/wt-popup.vue';
import WtTextarea from '@webitel/ui-sdk/components/wt-textarea/wt-textarea.vue';
import { ButtonColor, ComponentSize, IconColor } from '@webitel/ui-sdk/enums';
import convertDuration from '@webitel/ui-sdk/scripts/convertDuration';
import prettifyFileSize from '@webitel/ui-sdk/scripts/prettifyFileSize';
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';

import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';
import { getFileExtension } from '../../../scripts/fileTypes';
import type { AttachKind } from '../../../types';
import {
	type AttachPreviewItem,
	cellSpan,
	toPreviewItems,
} from '../scripts/attachPreview';
import AttachPreview from './attach-preview.vue';

const props = defineProps<{
	kind: AttachKind;
	/** what the operator picked; the modal keeps its own copy to remove from */
	files: File[];
	/** the composer's draft, to start the caption from */
	caption: string;
	/** Enter sends, as in the composer; off, Enter is a newline (mobile) */
	submitOnEnter: boolean;
}>();

const emit = defineEmits<{
	send: [
		payload: {
			files: File[];
			caption: string;
		},
	];
	/** closed without sending: X, Cancel, Esc, or the last file removed */
	close: [];
}>();

const { t } = useChatsV2I18n();

const items = ref<AttachPreviewItem[]>(
	toPreviewItems({
		files: props.files,
		kind: props.kind,
	}),
);
const captionText = ref(props.caption);

const captionPlaceholder = computed(() =>
	t(
		props.kind === 'media'
			? 'attach.mediaCaptionPlaceholder'
			: 'attach.captionPlaceholder',
	),
);

const captionField =
	useTemplateRef<InstanceType<typeof WtTextarea>>('caption-field');

const revoke = (item: AttachPreviewItem) => {
	if (item.url) URL.revokeObjectURL(item.url);
};

function markLoaded({
	item,
	duration,
}: {
	item: AttachPreviewItem;
	duration?: number;
}) {
	const target = items.value.find(({ key }) => key === item.key);
	if (!target) return;
	target.isLoading = false;
	// not `!!`: a 0 s clip still shows 0:00, and some webm report Infinity
	if (Number.isFinite(duration)) target.duration = duration;
}

function remove(item: AttachPreviewItem) {
	revoke(item);
	items.value = items.value.filter(({ key }) => key !== item.key);
	if (!items.value.length) emit('close');
}

function send() {
	if (!items.value.length) return;
	emit('send', {
		files: items.value.map(({ file }) => file),
		// whitespace alone is no caption
		caption: captionText.value?.trim() ? captionText.value : '',
	});
}

const fileMeta = (file: File) =>
	[
		prettifyFileSize(file.size),
		getFileExtension({
			name: file.name,
			mime: file.type,
		}),
	]
		.filter(Boolean)
		.join(' • ');

// capture + stop: an Esc that closes the modal is not also the app's Esc
useEventListener(
	document,
	'keydown',
	(event: KeyboardEvent) => {
		// Esc that dismisses an IME candidate list is not meant for the modal
		if (event.key !== 'Escape' || event.isComposing) return;
		event.stopPropagation();
		emit('close');
	},
	{
		capture: true,
	},
);

onMounted(() => {
	const field = (
		captionField.value?.$el as HTMLElement | undefined
	)?.querySelector('textarea');
	if (!field) return;
	field.focus();
	// after the draft it was pre-filled with, ready to type on
	field.setSelectionRange(field.value.length, field.value.length);
});

// closing unmounts the modal (the composer drops it), and so does leaving
// the chat; either way the previews go with it
onBeforeUnmount(() => {
	items.value.forEach(revoke);
});
</script>

<style scoped>
.attach-files-modal__main {
  display: flex;
  flex-direction: column;
  gap: var(--popup-sections-gap);
}

.attach-files-modal__label {
  align-self: flex-start;
}

.attach-files-modal__grid,
.attach-files-modal__list {
  max-height: 232px;
  overflow-y: auto;
}

.attach-files-modal__grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
    gap: var(--wt-ui-chats-attach-grid-gap);
}

.attach-files-modal__grid--single {
  display: flex;
  justify-content: center;
}

.attach-files-modal__cell {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: var(--p-player-wrapper-sm-border-radius);
}

.attach-files-modal__cell--single {
  width: var(--p-player-wrapper-sm-width);
}

.attach-files-modal__cell--half {
  grid-column: span 3;
}

.attach-files-modal__cell--third {
  grid-column: span 2;
}

.attach-files-modal__cell-preview {
  width: 100%;
  height: 100%;
}

.attach-files-modal__duration {
  position: absolute;
  bottom: var(--spacing-xs);
  left: var(--spacing-xs);
  border-radius: var(--border-radius--pill);
  background: var(--p-player-head-line-hover-background);
  padding: 0 var(--spacing-xs);
  color: var(--p-player-head-line-color);
}

.attach-files-modal__cell-remove {
  position: absolute;
  top: var(--spacing-2xs);
  right: var(--spacing-2xs);
  opacity: 0;
  transition: var(--transition);
  border-radius: var(--border-radius--pill);
  background: var(--p-player-head-line-hover-background);
  padding: var(--spacing-3xs);
}

.attach-files-modal__cell:hover .attach-files-modal__cell-remove,
.attach-files-modal__cell-remove:focus-visible {
  opacity: 1;
}

@media (hover: none) {
  .attach-files-modal__cell-remove {
    opacity: 1;
  }
}

.attach-files-modal__row {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  border-bottom: 1px solid var(--p-datatable-body-cell-border-color);
  background: var(--p-datatable-row-background);
  padding: var(--p-datatable-body-cell-padding);
  min-height: 64px;
}

.attach-files-modal__row-preview {
  flex: 0 0 auto;
  width: var(--icon-xl-size);
  height: var(--icon-xl-size);
}

.attach-files-modal__row-preview--thumb {
  height: 30px;
  overflow: hidden;
  border-radius: var(--border-radius);
}

.attach-files-modal__row-details {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
    color: var(--wt-ui-chats-attach-file-info-color);
}

.attach-files-modal__row-name,
.attach-files-modal__row-meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.attach-files-modal__caption :deep(textarea) {
  height: var(--p-textarea-min-height) !important;
  min-height: var(--p-textarea-min-height);
  max-height: var(--p-textarea-min-height);
  overflow: auto !important;
}
</style>
