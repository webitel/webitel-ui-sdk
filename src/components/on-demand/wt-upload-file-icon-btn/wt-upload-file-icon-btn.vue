<template>
  <div
    :class="{ 'wt-upload-file-icon-btn--disabled': disabled }"
    class="wt-upload-file-icon-btn"
  >
    <wt-loader
      v-if="loading"
      :size="ComponentSize.SM"
    />
    <wt-icon-btn
      v-else
      v-tooltip="t('reusable.upload')"
      :disabled="disabled"
      icon="upload"
      @click="triggerFileInput"
    />

    <input
      ref="fileInput"
      :accept="accept"
      :disabled="disabled"
      class="wt-upload-file-icon-btn__input"
      type="file"
      @change="inputFileHandler"
    >
  </div>
</template>

<script setup lang="ts">
import vTooltip from 'primevue/tooltip';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ComponentSize } from '../../../enums';
import WtIconBtn from '../../wt-icon-btn/wt-icon-btn.vue';
import WtLoader from '../../wt-loader/wt-loader.vue';

defineOptions({
	name: 'UploadFileIconBtn',
});

interface Props {
	accept?: string;
	disabled?: boolean;
	/** [Claude] shows a loader instead of the icon, e.g. while the picked file is being imported */
	loading?: boolean;
}

withDefaults(defineProps<Props>(), {
	accept: '.csv',
	disabled: false,
	loading: false,
});

const emit =
	defineEmits<(e: 'change', files: FileList | null, event: Event) => void>();

const { t } = useI18n();

const fileInput = ref<HTMLInputElement | null>(null);

const triggerFileInput = () => {
	fileInput.value?.click();
};

const clearFileInput = () => {
	if (fileInput.value) fileInput.value.value = '';
};

const inputFileHandler = (event: Event) => {
	const target = event.target as HTMLInputElement | null;
	const files = target?.files ?? null;

	emit('change', files, event);
	clearFileInput();
};
</script>

<style>
.wt-upload-file-icon-btn {
  position: relative;
  line-height: 0;
}

.wt-upload-file-icon-btn--disabled {
  pointer-events: none;
}

.wt-upload-file-icon-btn__input {
  position: absolute;
  top: calc(-1 * var(--spacing-3xs));
  left: 0;
  visibility: hidden;
  width: var(--spacing-md);
  height: var(--spacing-md);
  cursor: pointer;
  font-size: 0;
}
</style>
