<template>
  <div
    class="chat-message-document"
    :class="{ 'chat-message-document--right': props.selfSide }"
    @click="downloadDocument"
  >
    <div class="chat-message-document__icon-wrapper">
      <wt-icon class="chat-message-document__icon" icon="attach" />
    </div>
    <div class="chat-message-document__info-wrapper">
      <a class="chat-message-document__name typo-subtitle-2" :title="fileName">
        {{ fileName }}
      </a>
      <div class="chat-message-document__size typo-caption">
        {{ documentSize }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { prettifyFileSize } from '@webitel/ui-sdk/scripts';
import { computed } from 'vue';
import { isSafeAttachmentUrl } from '../../../../../../shared/scripts/isSafeAttachmentUrl';
import { stripBidiControls } from '../../../../../../shared/scripts/stripBidiControls';
import type { ChatMessageFile } from '../../../../types/ChatMessage.types';

const props = withDefaults(
	defineProps<{
		file: ChatMessageFile;
		selfSide?: boolean;
	}>(),
	{
		selfSide: false,
	},
);
const fileName = computed(() => stripBidiControls(props.file?.name ?? ''));
const documentSize = computed(() => {
	if (!props.file) return '';
	return prettifyFileSize(props.file.size);
});

function downloadDocument() {
	const url = props.file?.url;

	if (!isSafeAttachmentUrl(url)) return;

	const a = document.createElement('a');
	a.href = url;
	a.target = '_blank';
	a.rel = 'noopener noreferrer';
	// empty `download` lets the browser derive the filename from the URL
	a.download = fileName.value;
	a.click();
}
</script>

<style lang="scss" scoped>
.chat-message-document {
  display: flex;
  align-items: flex-start;
  cursor: pointer;
  padding: var(--spacing-xs);
  background: var(--primary-light-color);
  border-radius: var(--border-radius);

  &__icon-wrapper {
    display: flex;
    justify-content: center;
    margin-right: var(--spacing-xs);
    padding: var(--spacing-2xs);
  }

  &__info-wrapper {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;
  }

  &__name {
    cursor: pointer;
    overflow-wrap: break-word;
    color: var(--text-main-color);
  }

  &__size {
    color: var(--text-main-color);
  }

  &--right {
    flex-direction: row-reverse;
    background: var(--secondary-light-color);

    .chat-message-new-document__icon-wrapper {
      margin-right: 0;
      margin-left: var(--spacing-xs);
    }
  }
}
</style>
