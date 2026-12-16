<template>
  <div
    class="attach-preview"
    :class="{ 'attach-preview--loading': props.item.isLoading }"
  >
    <img
      v-if="props.item.preview === 'image' && !isBroken"
      class="attach-preview__media"
      :src="props.item.url"
      alt=""
      @load="emitLoaded()"
      @error="handleError"
    >
    <video
      v-else-if="props.item.preview === 'video' && !isBroken"
      class="attach-preview__media"
      :src="props.item.url"
      muted
      playsinline
      preload="metadata"
      @loadedmetadata="emitLoaded(($event.target as HTMLVideoElement).duration)"
      @loadeddata="emitLoaded(($event.target as HTMLVideoElement).duration)"
      @error="handleError"
    />
    <wt-icon
      v-else
      class="attach-preview__icon"
      :icon="icon"
      :size="props.iconSize"
    />
    <wt-loader
      v-if="props.item.isLoading"
      class="attach-preview__loader"
      size="sm"
      data-test="chat-attach-preview-loading"
    />
  </div>
</template>

<script setup lang="ts">
import { WtIcon, WtLoader } from '@webitel/ui-sdk/components';
import type { ComponentSize } from '@webitel/ui-sdk/enums';
import { computed, onBeforeUnmount, ref } from 'vue';

import type { AttachPreviewItem } from '../scripts/attachPreview';

const props = defineProps<{
	item: AttachPreviewItem;
	/** the fallback icon's size; wt-icon's own default when omitted */
	iconSize?: ComponentSize;
}>();

const emit = defineEmits<{
	/** the preview is ready to show (or will never be): stop the spinner */
	loaded: [
		payload: {
			item: AttachPreviewItem;
			duration?: number;
		},
	];
}>();

const isBroken = ref(false);

// TODO(WS-143): use getFileIconName from scripts/attachments once the
// rendering PR lands, so the list shows the same type icons as the history
const icon = computed(() => {
	if (props.item.preview === 'image') return 'preview-tag-image';
	if (props.item.preview === 'video') return 'preview-tag-video';
	return 'docs';
});

function emitLoaded(duration?: number) {
	emit('loaded', {
		item: props.item,
		duration,
	});
}

function handleError() {
	isBroken.value = true;
	emitLoaded();
}

/**
 * iOS Safari ignores `preload="metadata"`, so a video may never report in;
 * stop blurring it after a while rather than spin forever
 */
const VIDEO_LOAD_FALLBACK_MS = 5000;
const videoFallback =
	props.item.preview === 'video' && props.item.isLoading
		? setTimeout(() => {
				if (props.item.isLoading) emitLoaded();
			}, VIDEO_LOAD_FALLBACK_MS)
		: undefined;

onBeforeUnmount(() => clearTimeout(videoFallback));
</script>

<style scoped>
.attach-preview {
  display: flex;
  position: relative;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.attach-preview__media {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.attach-preview--loading .attach-preview__media {
  filter: blur(20px);
}

.attach-preview__loader {
  position: absolute;
  inset: 0;
  margin: auto;
}
</style>
