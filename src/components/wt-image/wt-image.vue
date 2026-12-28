<template>
  <div
class="wt-image" :style="{
    width: resolvedWidth,
    height: resolvedHeight,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    cursor: overlayIcon ? 'pointer' : 'auto'
  }" @click="emit('click', $event)">
    <!--    @slot Replaces `<img>` tag
            @scope `{ alt, src }`
     -->
    <slot v-bind="{ alt, src }">
      <p-image
        :alt="alt"
        :src="src as string"
        class="wt-image__img"
        @load="emit('load', $event)"
        @error="emit('error')"
      />
      <div v-if="overlayIcon" class="wt-image__overlay-icon">
        <wt-icon :icon="overlayIcon" :icon-prefix="overlayIconPrefix" :color="IconColor.ON_DARK" />
      </div>
    </slot>
  </div>
</template>

<script setup lang="ts">
import PImage from 'primevue/image';
import { computed } from 'vue';
import { IconColor } from '../../enums';
import WtIcon from '../wt-icon/wt-icon.vue';

const sizeToUnits = {
	'3xs': '32px',
	'2xs': '64px',
	xs: '92px',
	sm: '128px',
	md: '192px',
	lg: '256px',
	xl: '380px',
	'2xl': '512px',
	'3xl': '600px',
} as const;

const props = defineProps<{
	src: string | object;
	size?: keyof typeof sizeToUnits;
	alt?: string;
	width?: string | number;
	height?: string | number;
	minWidth?: string | number;
	minHeight?: string | number;
	maxWidth?: string | number;
	maxHeight?: string | number;
	overlayIcon?: string;
	overlayIconPrefix?: string;
}>();

const emit = defineEmits<{
	click: [
		event: MouseEvent,
	];
	/** the `<img>` loaded; not emitted when the slot replaces it */
	load: [
		event: Event,
	];
	/** the `<img>` failed to load; not emitted when the slot replaces it */
	error: [];
}>();

const resolvedWidth = computed(() => {
	const width = props.size ? sizeToUnits[props.size] : props.width;

	// if converted to Number without an error, it has no units in it
	if (width && +width) {
		return `${width}px`;
	}

	return width;
});

const resolvedHeight = computed(() => {
	// if (props.aspectRatio) return null;

	const height = props.size ? sizeToUnits[props.size] : props.height;

	// if converted to Number without an error, it has no units in it
	if (height && +height) {
		return `${height}px`;
	}

	return height;
});
</script>

<style scoped>
.wt-image {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.wt-image__img {
  display: inline-flex;
  max-width: 100%;
  max-height: 100%;
  width: 100%;
  height: auto;
}

.wt-image__overlay-icon {
  z-index: 2;
  opacity: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.25);
}

.wt-image__overlay-icon:hover {
  opacity: 1;
}
</style>
