<template>
  <div
    :id="composerId"
    ref="root"
    class="chat-composer"
  >
    <wt-textarea
      ref="field"
      class="chat-composer__field"
      :model-value="draft"
      :placeholder="t('composer.placeholder')"
      :disabled="isLocked"
      :submit-on-enter="props.submitOnEnter"
      autoresize
      @update:model-value="handleInput"
      @enter="send"
    />
    <div class="chat-composer__actions">
      <div class="chat-composer__actions-start">
        <template v-if="hasAction(ChatComposerAction.Attach)">
          <attach-menu
            :disabled="isLocked || isAttachingInProgress"
            @select="pickFiles"
          />
          <input
            ref="file-input"
            class="chat-composer__file-input"
            type="file"
            multiple
            hidden
            data-test="chat-attach-input"
            @change="handleFilesPicked"
          >
          <attach-files-modal
            v-if="picked"
            :kind="picked.kind"
            :files="picked.files"
            :caption="draft"
            :submit-on-enter="props.submitOnEnter"
            @send="attach"
            @close="closeModal"
          />
        </template>
        <wt-chat-emoji
          v-if="hasAction(ChatComposerAction.Emoji)"
          :popup-teleport-to="`#${composerId}`"
          :rounded="false"
          variant="text"
          size="sm"
          :title="t('composer.emoji')"
          @insert-emoji="insertText"
        />
        <slot
          name="actions"
          v-bind="slotProps"
        />
      </div>
      <wt-button
        v-if="hasAction(ChatComposerAction.Send)"
        class="chat-composer__send"
        icon="chat-send"
        color="secondary"
        size="sm"
        :loading="isSending"
        :disabled="!canSend"
        :title="t('composer.send')"
        @mousedown.prevent
        @click="send"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { WtButton, WtChatEmoji, WtTextarea } from '@webitel/ui-sdk/components';
import insertTextAtCursor from 'insert-text-at-cursor';
import {
	computed,
	nextTick,
	onBeforeUnmount,
	ref,
	useId,
	useTemplateRef,
} from 'vue';

import { useChatsV2I18n } from '../../locale/useChatsV2I18n';
import {
	type AttachKind,
	ChatComposerAction,
	type ChatComposerProps,
	type ChatComposerSlotProps,
} from '../../types';
import AttachFilesModal from './components/attach-files-modal.vue';
import AttachMenu from './components/attach-menu.vue';

const props = withDefaults(defineProps<ChatComposerProps>(), {
	actions: () => [
		ChatComposerAction.Attach,
		ChatComposerAction.Emoji,
		ChatComposerAction.Send,
	],
	submitOnEnter: true,
	disabled: false,
});

const draft = defineModel<string>('draft', {
	default: '',
});

const emit = defineEmits<{
	/** the operator changed the text: typing, pasting, an emoji; never a programmatic change */
	input: [];
}>();

defineSlots<{
	actions?: (props: ChatComposerSlotProps) => unknown;
}>();

const { t } = useChatsV2I18n();

// unique per instance: the emoji popup teleports into its own composer
const composerId = `chat-composer-${useId()}`;

const root = useTemplateRef<HTMLElement>('root');
const field = useTemplateRef<InstanceType<typeof WtTextarea>>('field');
const fileInput = useTemplateRef<HTMLInputElement>('file-input');

/** from Enter or Send until the text is out, the wait for the files included */
const isSending = ref(false);
/** `onAttach` pending: typing stays open, sending waits so text follows the files */
const isAttachingInProgress = ref(false);

/** which picker the menu opened last: the kind of the modal it opens */
const pickKind = ref<AttachKind>('files');
/** files picked and waiting in the "Attach files" modal */
const picked = ref<{
	kind: AttachKind;
	files: File[];
} | null>(null);

/** holds the field: disabled, or a text send in flight */
const isLocked = computed(() => props.disabled || isSending.value);
const canSend = computed(
	() =>
		Boolean(props.onSend) &&
		!isLocked.value &&
		// the modal took the draft as its caption; Tab can still reach the field
		!picked.value &&
		draft.value.trim().length > 0,
);

const hasAction = (action: ChatComposerAction) =>
	props.actions.includes(action);

const textarea = (): HTMLTextAreaElement | null =>
	(field.value?.$el as HTMLElement | undefined)?.querySelector('textarea') ??
	null;

function handleInput(value: string | undefined) {
	draft.value = value ?? '';
	emit('input');
}

function focus() {
	textarea()?.focus();
}

function isFocused(): boolean {
	const el = textarea();
	return Boolean(el) && document.activeElement === el;
}

function insertText(text: string) {
	const el = textarea();
	if (!el || el.disabled) {
		draft.value += text;
		return;
	}
	el.focus();
	// fires an input event, so the textarea's v-model picks the change up
	insertTextAtCursor(el, text);
}

/**
 * Empties the draft and leaves the focus where it is.
 * Not undoable: Ctrl+Z does not bring the text back.
 */
function clear() {
	draft.value = '';
}

/** Back to the field after a send, unless the operator moved on elsewhere. */
function restoreFocus() {
	const active = document.activeElement;
	const isElsewhere = active !== document.body && !root.value?.contains(active);
	if (!isElsewhere) focus();
}

async function send() {
	if (!canSend.value) return;
	isSending.value = true;
	// while files upload the text waits: `attach` sends it after them
	if (!isAttachingInProgress.value) await sendDraft();
}

async function sendDraft() {
	try {
		await props.onSend?.(draft.value);
		draft.value = '';
	} finally {
		// on reject the draft stays and the error propagates to the app
		isSending.value = false;
		// the field lost focus while disabled; put the operator back in it,
		// to type on after a send or to retry after a failure
		nextTick(restoreFocus);
	}
}

function pickFiles(kind: AttachKind) {
	const input = fileInput.value;
	if (!input) return;
	pickKind.value = kind;
	// set by hand and clicked in the same tick: Safari opens a picker only
	// while the menu click is still being handled, not after an await
	if (kind === 'media') input.accept = 'image/*,video/*';
	else input.removeAttribute('accept');
	input.click();
}

function handleFilesPicked(event: Event) {
	const input = event.target as HTMLInputElement;
	const files = Array.from(input.files ?? []);
	// reset so picking the same file again still fires change
	input.value = '';

	// a cancelled picker picks nothing and opens nothing
	if (
		!files.length ||
		!props.onAttach ||
		isLocked.value ||
		isAttachingInProgress.value
	)
		return;

	picked.value = {
		kind: pickKind.value,
		files,
	};
}

/** back to the field, to type on while the files go out (or after a cancel) */
function closeModal() {
	picked.value = null;
	nextTick(focus);
}

async function attach(payload: { files: File[]; caption: string }) {
	// one send per modal, however many clicks or Enters reach it; the modal
	// never opens without onAttach, the check narrows its type
	if (!picked.value || !props.onAttach) return;
	closeModal();
	// the caption took the draft along with it
	draft.value = '';

	isAttachingInProgress.value = true;
	try {
		await props.onAttach(payload);
	} catch (error) {
		// the text is not sent after files that failed: the draft stays
		isSending.value = false;
		nextTick(restoreFocus);
		throw error;
	} finally {
		// on reject the failed message stays in the history with Retry, and
		// the error propagates to the app
		isAttachingInProgress.value = false;
	}
	if (isSending.value) await sendDraft();
}

// a composer that is gone sends nothing; its draft stays with the v-model
onBeforeUnmount(() => {
	isSending.value = false;
});

const slotProps = computed<ChatComposerSlotProps>(() => ({
	insertText,
	focus,
	clear,
	disabled: isLocked.value,
	attaching: isAttachingInProgress.value,
}));

defineExpose({
	focus,
	isFocused,
	insertText,
	clear,
});
</script>

<style scoped>
.chat-composer {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--wt-ws-message-composer-sizes-root-gap);
  padding: var(--wt-ws-message-composer-sizes-root-padding-y) var(--wt-ws-message-composer-sizes-root-padding-x);
  border-radius: var(--wt-ws-message-composer-sizes-root-border-radius);
  background: var(--wt-ws-message-composer-colors-root-background);
}

.chat-composer__field {
  min-height: 0;
}

/* grows to four lines, then scrolls */
.chat-composer__field :deep(textarea) {
  max-height: calc(4lh + 2 * var(--p-textarea-padding-y) + 2px);
  min-height: auto;
  overflow: auto !important;
}

.chat-composer__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wt-ws-message-composer-sizes-root-gap);
}

.chat-composer__actions-start {
  display: flex;
  align-items: center;
  gap: var(--spacing-2xs);
}
</style>
