<template>
  <div
    ref="root"
    v-clickaway="onClickaway"
    class="wt-chat-emoji"
  >
    <wt-button
      :size="size"
      :variant="buttonVariant"
      color="secondary"
      icon="chat-emoji"
      :rounded="rounded"
      wide
      @click="togglePicker"
    />
		<teleport
			defer
			:disabled="!popupTeleportTo"
		 	:to="teleportValue"
		>
			<div
				v-if="isOpened"
				ref="emojiPickerWrapper"
				class="wt-chat-emoji__wrapper"
				:class="`wt-chat-emoji__wrapper--${popupAlign}`"
				:style="{ left: popupLeft }"
			></div>
		</teleport>
	</div>
</template>

<script setup>
import {
	ButtonVariant,
	ComponentSize,
	PopupAlign,
} from '@webitel/ui-sdk/enums';
import * as EmojiPicker from 'emoji-picker-element/picker'; ///!not delete
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import vClickaway from '../../../directives/clickaway/clickaway.js';
import { eventBus } from '../../../scripts';
import WtButton from '../../wt-button/wt-button.vue';

const props = defineProps({
	size: {
		type: String,
		default: ComponentSize.MD,
	},
	/**
	 * @author HlukhovYe
	 * teleport popup to specific element, pass selector
	 * https://webitel.atlassian.net/browse/WTEL-8731
	 */
	popupTeleportTo: {
		type: String,
		default: '',
	},
	/**
	 * Horizontal position of the popup: `center` of the element it is positioned in,
	 * or its left edge on the `left` edge of the button.
	 * @type {PopupAlign}
	 * @options ['center', 'left']
	 */
	popupAlign: {
		type: String,
		default: PopupAlign.CENTER,
	},
	filled: {
		type: Boolean,
		default: false,
	},
	/**
	 * Button variant while the picker is closed and the button is not `filled`.
	 * @type {ButtonVariant}
	 * @options ['outlined', 'text']
	 */
	variant: {
		type: String,
		default: ButtonVariant.OUTLINED,
	},
	rounded: {
		type: Boolean,
		default: true,
	},
});

const emit = defineEmits([
	'insert-emoji',
]);

const root = ref(null);
const emojiPickerWrapper = ref(null);
const popupLeft = ref(null);
const isOpened = ref(false);
const picker = ref(null);

// Teleport's to prop is required even if it's disabled
const teleportValue = computed(() => props.popupTeleportTo || 'body');
const buttonVariant = computed(() =>
	props.filled || isOpened.value ? ButtonVariant.ACTIVE : props.variant,
);

// The popup may be teleported away from the button, so CSS alone can't line them up
const alignPopup = () => {
	if (props.popupAlign !== PopupAlign.LEFT) return;
	const container = emojiPickerWrapper.value?.offsetParent;
	if (!container) return;
	const buttonLeft = root.value.getBoundingClientRect().left;
	popupLeft.value = `${buttonLeft - container.getBoundingClientRect().left}px`;
};

const initPicker = async () => {
	if (picker.value) return;

	picker.value = document.createElement('emoji-picker');

	appendPicker();
	picker.value.addEventListener('emoji-click', emitEmojiClickEvent);
};

const appendPicker = () => {
	if (emojiPickerWrapper.value && picker.value) {
		emojiPickerWrapper.value.appendChild(picker.value);
	}
};

const emitEmojiClickEvent = (event) => {
	const { unicode } = event.detail;
	emit('insert-emoji', unicode);
	closePicker();
};

const closePicker = () => {
	isOpened.value = false;
	if (picker.value && emojiPickerWrapper.value) {
		picker.value.removeEventListener('emoji-click', emitEmojiClickEvent);
		emojiPickerWrapper.value.removeChild(picker.value);
		picker.value = null;
	}
};

const onClickaway = (event) => {
	if (emojiPickerWrapper.value?.contains(event.target)) return;
	closePicker();
};

const togglePicker = async () => {
	focusOnInput();
	isOpened.value = !isOpened.value;
	if (isOpened.value) {
		await nextTick();
		alignPopup();
		await initPicker();
	} else {
		closePicker();
	}
};
const focusOnInput = () => eventBus.$emit('chat-input-focus');

onBeforeUnmount(() => {
	closePicker();
});
</script>

<style scoped>
.wt-chat-emoji {
  position: relative;
  width: 100%;
}

.wt-chat-emoji__wrapper {
	position: absolute;
	left: 50%;
	bottom: calc(100% + var(--spacing-xs));
	z-index: calc(var(--popup-wrapper-z-index) - 1);
}

:deep() emoji-picker {
	--background: var(--content-wrapper-color);
	--border-color: var(--secondary-color);
	transform: translateX(-50%);
}

.wt-chat-emoji__wrapper--left :deep(emoji-picker) {
	transform: none;
}
</style>
