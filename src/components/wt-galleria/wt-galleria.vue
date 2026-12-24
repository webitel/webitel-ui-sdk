<template>
  <p-galleria
    v-model:visible="visible"
    :active-index="shownIndex"
    :value="value"
    :show-thumbnails="showThumbnails"
    full-screen
    circular
    show-item-navigators
    :num-visible="5"
    :pt="{
        root: {
            class: [{ 'flex flex-col': fullScreen }],
        },
        content: {
            class: ['relative', { 'wt-galleria__content--fullscreen': fullScreen }]
        },
        thumbnails: 'wt-galleria__thumbnails',
        closeButton: {
          style: { display: fullScreen ? 'none' : 'block' },
        },
    }"
    @update:active-index="activeIndex = $event"
  >
    <template #item="{item}: {item: WtGalleriaItem}">
      <div
        class="wt-galleria__image-container"
        :class="{ 'wt-galleria__image-container--preview': !fullScreen }"
      >
        <wt-loader v-if="isImageOnLoad" />
        <img
          v-show="!isImageOnLoad"
          class="wt-galleria__image"
          :class="{ 'wt-galleria__image--fullscreen': fullScreen }"
          :src="item?.src"
          :alt="item?.title"
          @load="onImageLoad"
        />
      </div>
    </template>
    <template #thumbnail="{item}: {item: WtGalleriaItem}">
        <img :src="item?.thumbnailSrc" :alt="item?.title" class="wt-galleria__thumbnail" />
    </template>
    <template #closeicon>
      <wt-icon
        icon="close"
      />
    </template>
    <template #previousitemicon>
      <wt-icon
        icon="arrow-left"
      />
    </template>
    <template #nextitemicon>
      <wt-icon
        icon="arrow-right"
      />
    </template>
    <template #previousthumbnailicon>
      <wt-icon
        icon="arrow-left"
      />
    </template>
    <template #nextthumbnailicon>
      <wt-icon
        icon="arrow-right"
      />
    </template>
    <template #footer>
      <div class="wt-galleria__footer">
        <wt-icon
          icon="tile"
          @click="toggleThumbnails"
        />
        <span v-if="value.length" class="wt-galleria__footer-info">
            <span>{{ activeIndex + 1 }}/{{ value.length }}</span>
            <span>{{ value[activeIndex].title }}</span>
            <span>{{ value[activeIndex].description }}</span>
        </span>
        <div class="wt-galleria__footer-actions">
          <wt-icon
            icon="download"
            @click="emit('download', activeIndex)"
          />
          <wt-icon
            icon="bucket"
            :disabled="deleteDisabled"
            @click="handleDelete"
          />
          <wt-icon
            :icon="fullScreen ? 'collapse' : 'expand'"
            @click="toggleFullScreen"
          />
        </div>
      </div>
    </template>
  </p-galleria>
  <delete-confirmation-popup
    :shown="isDeleteConfirmationPopup"
    :callback="deleteCallback"
    :delete-count="deleteCount"
    @close="closeDelete"
  />
</template>

<script setup lang="ts">
import type { GalleriaProps } from 'primevue';
import PGalleria from 'primevue/galleria';
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import DeleteConfirmationPopup from '../../modules/DeleteConfirmationPopup/components/delete-confirmation-popup.vue';
import { useDeleteConfirmationPopup } from '../../modules/DeleteConfirmationPopup/composables/useDeleteConfirmationPopup';
import {
	useGalleriaFullscreen,
	useGalleriaMaskClick,
} from '../_internals/composables';
import WtIcon from '../wt-icon/wt-icon.vue';
import WtLoader from '../wt-loader/wt-loader.vue';
import type { WtGalleriaItem } from './types/WtGalleria';

/**
 * @emits {number} download - Fires when download button is clicked. Emits index of the image to download
 * @emits {number} delete - Fires when delete button is clicked. Emits index of the image to delete
 */
interface Props extends GalleriaProps {
	/**
	 * Array of image objects. Each object should have: src (string), thumbnailSrc (string), title (string), description (string, optional)
	 * @type {WtGalleriaItem[]}
	 * @default []
	 */
	value: WtGalleriaItem[];
	/**
	 * Disables the delete icon. The click does not open the confirmation.
	 */
	deleteDisabled?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits([
	'download',
	'delete',
]);

/**
 * [V-MODEL] Controls the visibility of the gallery modal. Use v-model:visible for two-way binding
 * @model visible
 */
const visible = defineModel<boolean>('visible', {
	required: true,
});
/**
 * [V-MODEL] Index of the currently displayed image. Use v-model:active-index for two-way binding
 * @model activeIndex
 */
const activeIndex = defineModel<number>('activeIndex', {
	default: 0,
	required: false,
});
const currentImage = computed(() => props.value[activeIndex.value]);
/**
 * PrimeVue's thumbnail strip scrolls to the active image only when its
 * `activeIndex` prop changes, never on mount. So it mounts with 0 and gets the
 * real index a tick later: that change of `shownIndex` is what scrolls it.
 */
const isStripMounting = ref(false);
const shownIndex = computed(() =>
	isStripMounting.value ? 0 : activeIndex.value,
);
const scrollStripOnMount = () => {
	isStripMounting.value = true;
	// p-galleria mounts the strip within this render flush
	nextTick(() => {
		isStripMounting.value = false;
	});
};
const isImageOnLoad = ref(true);

const showThumbnails = ref(true);

const { fullScreen, toggleFullScreen } = useGalleriaFullscreen();

const { listenMaskElementClick, removeMaskElementClick } =
	useGalleriaMaskClick(visible);

const {
	isVisible: isDeleteConfirmationPopup,
	deleteCount,
	deleteCallback,

	askDeleteConfirmation,
	closeDelete,
} = useDeleteConfirmationPopup();

const toggleThumbnails = () => {
	showThumbnails.value = !showThumbnails.value;
	// shown again, the strip is mounted anew
	if (showThumbnails.value) scrollStripOnMount();
};

const onImageLoad = () => {
	isImageOnLoad.value = false;
};

const handleDelete = () => {
	if (props.deleteDisabled) return;
	if (fullScreen.value) toggleFullScreen();
	askDeleteConfirmation({
		callback: () => emit('delete', activeIndex),
	});
};

watch(
	() => currentImage.value,
	(oldValue, newValue) => {
		if (oldValue?.src === newValue?.src) return;
		isImageOnLoad.value = true;
	},
	{
		deep: true,
	},
);

watch(
	() => visible.value,
	() => {
		if (!visible.value) {
			activeIndex.value = 0;
			removeMaskElementClick();
		} else {
			scrollStripOnMount();
			nextTick(() => {
				listenMaskElementClick();
			});
		}
	},
);

watch(
	() => props.value,
	() => {
		if (!props.value.length) {
			visible.value = false;
		}
	},
);

onMounted(() => {
	if (visible.value) {
		scrollStripOnMount();
		listenMaskElementClick();
	}
});

onUnmounted(() => {
	removeMaskElementClick();
});
</script>

<style>
.wt-galleria__image-container {
  background-color: var(--dp-24-surface-color);
  max-width: 100%;
  display: flex;
  align-items: center;
}

.wt-galleria__content--fullscreen {
flex: 1 1 0;
  justify-content: center;
}

.wt-galleria__image {
width: 100%;
  height: 100%;
  object-fit: contain;
}

.wt-galleria__thumbnails {
  position: absolute;
  width: 100%;
  left: 0;
  bottom: 0;
}

.wt-galleria__thumbnail {
object-fit: cover;
}

.wt-galleria__footer {
display: flex;
  align-items: center;
  gap: 0.5rem;
}

.wt-galleria__footer-info {
display: flex;
  gap: 0.5rem;
}

.wt-galleria__footer .wt-icon {
  cursor: pointer;
}

.wt-galleria__footer .wt-icon--disabled {
  cursor: default;
  pointer-events: none;
}

.wt-galleria__footer-actions {
margin-left: auto;
  display: flex;
  gap: 0.5rem;
}</style>
