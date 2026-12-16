<template>
  <!-- never uploaded: the reason in place of the size, nothing to download -->
  <div
    v-if="props.failureReason"
    class="message-file-card message-file-card--unsent"
    data-test="chat-file-card"
  >
    <!-- TODO(WS-145): `docs` tinted red stands in for the design's blocked-file icon, missing from ui-sdk (TECH_DEBT.md) -->
    <wt-icon
      class="message-file-card__icon"
      icon="docs"
      :size="ComponentSize.XL"
    />
    <span class="message-file-card__details">
      <span class="message-file-card__name typo-body-2-bold">{{ props.file.name }}</span>
      <span class="message-file-card__error typo-body-2-bold">{{ props.failureReason }}</span>
    </span>
  </div>
  <!-- still uploading: a spinner in place of the icon, nothing to download yet -->
  <div
    v-else-if="props.sending"
    class="message-file-card"
    data-test="chat-file-card"
  >
    <span
      class="message-file-card__icon message-file-card__spinner"
      data-test="chat-attachment-sending"
    >
      <wt-loader size="sm" />
    </span>
    <span class="message-file-card__details">
      <span class="message-file-card__name typo-body-2-bold">{{ props.file.name }}</span>
      <span
        v-if="meta"
        class="message-file-card__meta typo-body-2"
      >{{ meta }}</span>
    </span>
  </div>
  <a
    v-else
    class="message-file-card"
    data-test="chat-file-card"
    :href="toSafeAttachmentUrl(props.file.url)"
    target="_blank"
    rel="noopener noreferrer"
    download
    :title="t('history.download')"
  >
    <wt-icon
      class="message-file-card__icon"
      :icon="icon"
      :size="ComponentSize.XL"
    />
    <span class="message-file-card__details">
      <span class="message-file-card__name typo-body-2-bold">{{ props.file.name }}</span>
      <span
        v-if="meta"
        class="message-file-card__meta typo-body-2"
      >{{ meta }}</span>
    </span>
  </a>
</template>

<script setup lang="ts">
import { WtIcon, WtLoader } from '@webitel/ui-sdk/components';
import { ComponentSize } from '@webitel/ui-sdk/enums';
import { prettifyFileSize } from '@webitel/ui-sdk/scripts';
import { computed } from 'vue';

import { toSafeAttachmentUrl } from '../../../../shared/scripts/isSafeAttachmentUrl';
import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';
import {
	type ChatFileCard,
	getFileExtension,
	getFileIconName,
	getMimeExtension,
} from '../../../scripts/attachments';

const props = defineProps<{
	file: ChatFileCard;
	/** still uploading: a spinner in place of the icon */
	sending?: boolean;
	/** not sent: why, in place of the size */
	failureReason?: string;
}>();

const { t } = useChatsV2I18n();

const icon = computed(() =>
	getFileIconName({
		name: props.file.name,
		mime: props.file.mime ?? '',
	}),
);

const extension = computed(
	() =>
		getFileExtension({
			name: props.file.name,
		}) ||
		getMimeExtension({
			mime: props.file.mime,
		}),
);

// "66 Kb • pdf", as AC_30.01.06 lists a file's size and extension
const meta = computed(() =>
	[
		// REST sends sizes as strings, so '0' must not read as a size
		Number(props.file.size) > 0 ? prettifyFileSize(props.file.size) : '',
		extension.value,
	]
		.filter(Boolean)
		.join(' • '),
);
</script>

<style scoped>
.message-file-card {
  display: flex;
  align-items: center;
  gap: var(--spacing-2xs);
  max-width: 256px;
  color: inherit;
  text-decoration: none;
}

.message-file-card__icon {
  flex-shrink: 0;
}

.message-file-card__spinner {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--icon-xl-size);
  height: var(--icon-xl-size);
}

.message-file-card__details {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.message-file-card__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.message-file-card--unsent {
  align-items: flex-start;
}

/* the design's red "blocked file" icon is not in the ui-sdk icon set yet */
.message-file-card--unsent .message-file-card__icon {
  --icon-color: var(--text-error-color);
}

.message-file-card__error {
  color: var(--text-error-color);
}
</style>
