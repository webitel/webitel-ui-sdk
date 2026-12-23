<template>
  <wt-textarea
    ref="chatTextFieldInput"
    class="chat-text-field"
    :model-value="textModel"
    :placeholder="t('@webitel/ui-chats.ui.messaging.textAreaPlaceholder')"
    :size="size"
    :submit-on-enter="props.submitOnEnter"
    autoresize
    @update:model-value="send"
    @enter="emit('enter')"
  />
</template>

<script setup lang="ts">
import { WtTextarea } from '@webitel/ui-sdk/components';
import { ComponentSize } from '@webitel/ui-sdk/enums';
import insertTextAtCursor from 'insert-text-at-cursor';
import type { Emitter } from 'mitt';
import { computed, inject, onUnmounted, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';

import type { UiChatsEmitterEvents } from '../../../../utils/emitter';

const { t } = useI18n();

const textModel = defineModel<string>('text', {
	required: true,
});

const size = inject<ComponentSize>('size');
const uiChatsEmitter = inject<Emitter<UiChatsEmitterEvents>>('uiChatsEmitter');

const handleInsertAtCursor = ({ text }: { text: string }) =>
	insertAtCursor(text);

if (uiChatsEmitter) {
	uiChatsEmitter.on('insertAtCursor', handleInsertAtCursor);
	uiChatsEmitter.on('focusOnTextField', focus);
	onUnmounted(() => {
		uiChatsEmitter.off('insertAtCursor', handleInsertAtCursor);
		uiChatsEmitter.off('focusOnTextField', focus);
	});
}

const props = withDefaults(
	defineProps<{
		submitOnEnter?: boolean;
	}>(),
	{
		submitOnEnter: true,
	},
);

const emit = defineEmits<{
	enter: [];
}>();

const chatTextFieldInputRef =
	useTemplateRef<typeof WtTextarea>('chatTextFieldInput');

const textareaEl = computed(() =>
	chatTextFieldInputRef.value?.$el.querySelector('textarea'),
);

function send(text?: string) {
	textModel.value = text ?? '';
}

function focus() {
	textareaEl.value?.focus();
}

function insertAtCursor(text: string) {
	focus();
	const textarea = textareaEl.value;
	if (!textarea) return;
	insertTextAtCursor(textarea, text);
}
</script>

<style scoped>
.chat-text-field {
  min-height: 0;
}

.chat-text-field :deep(textarea) {
  /* https://webitel.atlassian.net/browse/WTEL-7388
   fixed styles after component migrated on vuetify */
  max-height: 100%;
  min-height: auto;
  overflow: auto !important;
}
</style>
