<template>
  <div
    v-show="showPopupComponent"
    :class="[
      `wt-popup--size-${size}`, 
      height && `wt-popup--height-${height}`,
      {
      'wt-popup--overflow': overflow,
      }]"
    class="wt-popup"
  >
    <!--    &lt;!&ndash;  @slot check source code for scoped bindings :( &ndash;&gt;-->
    <!--    <slot-->
    <!--      class="wt-popup-activator"-->
    <!--      name="activator"-->
    <!--      v-bind="{-->
    <!--    shown: wrapperShown,-->
    <!--    size,-->
    <!--    disabled,-->
    <!--    open: openPopup,-->
    <!--    close: closePopup,-->
    <!--    toggle: togglePopup,-->
    <!--  } as ActivatorSlotScope"-->
    <!--    />-->

    <transition-slide :offset="[0, -1440 / 2]">
      <aside v-if="wrapperShown" class="wt-popup__popup">
        <header class="wt-popup__header typo-subtitle-1">
          <slot name="header">
            <h3 class="wt-popup__title">
              <slot name="title" />
            </h3>
          </slot>
          <wt-icon-btn v-if="closable" :disabled="closeDisabled" class="wt-popup__close-btn" icon="close" @click="emit('close')" />
        </header>
        <section v-if="$slots.main" class="wt-popup__main wt-scrollbar typo-body-1">
          <slot name="main" />
        </section>
        <footer v-if="$slots.actions" class="wt-popup__actions">
          <slot name="actions" />
        </footer>
      </aside>
    </transition-slide>
  </div>
</template>

<script lang="ts" setup>
import { TransitionSlide } from '@morev/vue-transitions';
import { useScrollLock } from '@vueuse/core';
import { computed, ref, watch } from 'vue';

import { ComponentSize } from '../../enums/ComponentSize/ComponentSize';

import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';

interface Props {
	/**
	 * can be used to force popup visibility state
	 * even if it is controlled by activator slot
	 */
	shown?: boolean;
	size?: ComponentSize;
	/**
	 * temprorary height of the popup for WS2
	 * to avoid WS1 popup broken
	 * will be removed after primevue migration
	 */
	height?: ComponentSize;
	/**
	 * if true, popup contents will overflow popup container, without scrolling
	 * useful for small popups with select components, which have not enough space
	 * to show its dropdown content without scrolling the popup
	 */
	overflow?: boolean;
	/**
	 * disable popup visibility
	 * __even if `shown` prop is "true"__
	 */
	disabled?: boolean;
	closable?: boolean;
	closeDisabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
	shown: true, // TODO: change me to false after refactor
	size: ComponentSize.MD,
	overflow: false,
	disabled: false,
	closable: true,
	closeDisabled: false,
});

const emit = defineEmits<{
	/**
	 * popup header "close" button clicked
	 */
	close: [];
	'popup:opened': [];
	'popup:closed': [];
}>();

interface ActivatorSlotScope {
	shown: Props['shown'];
	size: Props['size'];
	disabled: Props['disabled'];
	open: () => void;
	close: () => void;
	toggle: () => void;
}

const slots = defineSlots<{
	activator?: ActivatorSlotScope;
	header?: () => unknown;
	title?: () => unknown;
	main?: () => unknown;
	actions?: () => unknown;
}>();
const activatorMode = !!slots.activator;

const wrapperShown = ref(props.shown);
const isCloseAnimationPlaying = ref(false);

const openPopup = () => {
	wrapperShown.value = true;
};

const closePopup = () => {
	isCloseAnimationPlaying.value = true;
	wrapperShown.value = false;

	setTimeout(() => {
		isCloseAnimationPlaying.value = false;
	}, 200); // 200 -> 0.2s css var(--transition); duration
};

// const togglePopup = () => {
//   if (wrapperShown.value) {
//     closePopup();
//   } else {
//     openPopup();
//   }
// };

const showPopupComponent = computed(() => {
	return wrapperShown.value || isCloseAnimationPlaying.value;
});

// lock page (body) scroll while the popup overlay is visible
const isBodyScrollLocked = useScrollLock(document.body);

watch(
	showPopupComponent,
	(isVisible) => {
		isBodyScrollLocked.value = isVisible;
	},
	{
		immediate: true,
	},
);

// overlay should be shown before popup to show animation properly
watch(
	() => props.shown,
	(value) => {
		/*
		 * prop shown default value =true is used to allow backwards compatibility with
		 * older wt-popup API, when popup visibility was controlled simply by v-if
		 *
		 * however, in latest component API design using activator slot is recommended,
		 * but if that's so, there's no `shown` prop => it's true by default => popup is initially shown
		 * so we need to handle initial popup visibility depending on activator slot presence
		 */
		if (activatorMode) return;

		if (value) {
			openPopup();
		} else {
			closePopup();
		}
	},
);

watch(wrapperShown, (value) => {
	if (value) {
		emit('popup:opened');
	} else {
		emit('popup:closed');
	}
});
</script>

<style scoped>
/* @author liza-pohranichna
 * need to reuse popup-wrapper styles in player component https://webitel.atlassian.net/browse/WTEL-7723
 */
.wt-popup {
  display: flex;
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  justify-content: center;
  align-items: center;
  z-index: var(--popup-wrapper-z-index);
  background: var(--wt-popup-shadow-color);
}

.wt-popup--size-xs .wt-popup__popup {
  width: var(--wt-popup-size-xs);
}

.wt-popup--size-sm .wt-popup__popup {
  width: var(--wt-popup-size-sm);
}

.wt-popup--size-md .wt-popup__popup {
  width: var(--wt-popup-size-md);
}

.wt-popup--size-lg .wt-popup__popup {
  width: var(--wt-popup-size-lg);
}

.wt-popup--height-sm .wt-popup__popup {
  height: var(--wt-popup-height-sm);
}

.wt-popup--height-md .wt-popup__popup {
  height: var(--wt-popup-height-md);
}

.wt-popup--height-lg .wt-popup__popup {
  height: var(--wt-popup-height-lg);
}

.wt-popup__popup {
  display: flex;
  flex-direction: column;
  gap: var(--popup-sections-gap);
  z-index: 1;
  margin: var(--popup-padding);
  box-shadow: var(--elevation-10);
  border-radius: var(--border-radius);
  background: var(--wt-popup-background-color);
  padding: var(--popup-padding);
  max-height: var(--popup-max-height);
}

.wt-popup__header {
  display: flex;
  position: relative;
  justify-content: space-between;
  align-items: center;
  gap: var(--popup-header-padding);
  border-radius: var(--border-radius);
  background: var(--wt-popup-header-background-color);
  padding: var(--popup-header-padding);
  color: var(--wt-popup-header-text-color);
}

.wt-popup__title {
  flex-grow: 1;
  font: inherit;
}

.wt-popup__close-btn {
  flex: 0 0 var(--icon-md-size);
}

.wt-popup__main {
  flex-grow: 1;
  padding-right: var(--popup-main-section-padding-right);
  min-height: 0;
  overflow-y: auto;
}

.wt-popup__actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--popup-actions-padding);
  padding: var(--popup-actions-padding);
}

.wt-popup--overflow .wt-popup__popup {
  overflow: visible;
}

.wt-popup--overflow .wt-popup__main {
  padding-right: 0;
  overflow: visible;
}
</style>
