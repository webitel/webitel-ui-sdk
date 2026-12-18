<template>
  <div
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
			></div>
		</teleport>
	</div>
</template>

<script setup>
import { WtButton } from '@webitel/ui-sdk/components';
import { ButtonVariant, ComponentSize } from '@webitel/ui-sdk/enums';
import * as EmojiPicker from 'emoji-picker-element/picker'; ///!not delete
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import vClickaway from '../../../directives/clickaway/clickaway.js';
import { eventBus } from '../../../scripts';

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

const emojiPickerWrapper = ref(null);
const isOpened = ref(false);
const picker = ref(null);

// Teleport's to prop is required even if it's disabled
const teleportValue = computed(() => props.popupTeleportTo || 'body');
const buttonVariant = computed(() =>
	props.filled || isOpened.value ? ButtonVariant.ACTIVE : props.variant,
);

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
</style>
