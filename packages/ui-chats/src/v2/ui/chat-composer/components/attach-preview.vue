<template>
  <div
    class="attach-preview"
    :class="{ 'attach-preview--loading': props.item.isLoading }"
  >
    <wt-image
      v-if="props.item.preview === 'image' && !isBroken"
      class="attach-preview__media attach-preview__image"
      :src="props.item.url ?? ''"
      alt=""
      width="100%"
      height="100%"
      @load="emitLoaded()"
      @error="handleError"
    />
    <!-- a thumbnail, not a player: docs/adr/0005-ui-chats-attach-previews-use-native-video.md -->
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
import WtIcon from '@webitel/ui-sdk/components/wt-icon/wt-icon.vue';
import WtImage from '@webitel/ui-sdk/components/wt-image/wt-image.vue';
import WtLoader from '@webitel/ui-sdk/components/wt-loader/wt-loader.vue';
import type { ComponentSize } from '@webitel/ui-sdk/enums';
import { computed, ref } from 'vue';

import { getFileIconName } from '../../../scripts/fileTypes';
import { useSafariVideoFallback } from '../composables/useSafariVideoFallback';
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

// the same type icons as the history's file cards
const icon = computed(() =>
	getFileIconName({
		name: props.item.file.name,
		mime: props.item.file.type,
	}),
);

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

useSafariVideoFallback({
	isWaiting: () => props.item.preview === 'video' && props.item.isLoading,
	onGiveUp: () => emitLoaded(),
});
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

.attach-preview__image :deep(.wt-image__img),
.attach-preview__image :deep(img) {
  width: 100%;
  height: 100%;
}

.attach-preview__image :deep(img) {
  display: block;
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
