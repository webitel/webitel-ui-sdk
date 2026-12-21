<template>
  <div
    :id="composerId"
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
      @update:model-value="draft = $event ?? ''"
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
        :loading="isSending || isSendQueued"
        :disabled="isLocked || !canSend"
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

defineSlots<{
	actions?: (props: ChatComposerSlotProps) => unknown;
}>();

const { t } = useChatsV2I18n();

// unique per instance: the emoji popup teleports into its own composer
const composerId = `chat-composer-${useId()}`;

const field = useTemplateRef<InstanceType<typeof WtTextarea>>('field');
const fileInput = useTemplateRef<HTMLInputElement>('file-input');

const isSending = ref(false);
/** `onAttach` pending: typing stays open, sending waits so text follows the files */
const isAttachingInProgress = ref(false);
/**
 * The draft as Enter or Send left it while attaching: it goes once the files
 * are out, and only if it is still the same.
 */
const queuedDraft = ref<string | null>(null);
/** an edit since (a quick reply included) takes the draft out of the queue */
const isSendQueued = computed(
	() => queuedDraft.value !== null && queuedDraft.value === draft.value,
);

/** which picker the menu opened last: the kind of the modal it opens */
const pickKind = ref<AttachKind>('files');
/** files picked and waiting in the "Attach files" modal */
const picked = ref<{
	kind: AttachKind;
	files: File[];
} | null>(null);

/** holds the field: disabled, or a text send in flight */
const isLocked = computed(() => props.disabled || isSending.value);
const canSend = computed(() => draft.value.trim().length > 0);

const hasAction = (action: ChatComposerAction) =>
	props.actions.includes(action);

const textarea = (): HTMLTextAreaElement | null =>
	(field.value?.$el as HTMLElement | undefined)?.querySelector('textarea') ??
	null;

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

const canSubmit = () =>
	Boolean(props.onSend) &&
	!isLocked.value &&
	// the modal took the draft as its caption; Tab can still reach the field
	!picked.value &&
	canSend.value;

async function submit({ restoreFocus }: { restoreFocus: boolean }) {
	isSending.value = true;
	try {
		await props.onSend?.(draft.value);
		draft.value = '';
	} finally {
		// on reject the draft stays and the error propagates to the app
		isSending.value = false;
		// the field lost focus while disabled; put the operator back in it,
		// to type on after a send or to retry after a failure
		if (restoreFocus) nextTick(focus);
	}
}

async function send() {
	if (!canSubmit()) return;
	if (isAttachingInProgress.value) {
		queuedDraft.value = draft.value;
		return;
	}
	await submit({
		restoreFocus: true,
	});
}

async function sendQueued() {
	const queued = isSendQueued.value;
	queuedDraft.value = null;
	if (!queued || !canSubmit()) return;
	await submit({
		// the operator may be typing elsewhere by now: a later Enter there must
		// not land in this chat
		restoreFocus: isFocused(),
	});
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
		queuedDraft.value = null;
		throw error;
	} finally {
		// on reject the failed message stays in the history with Retry, and
		// the error propagates to the app
		isAttachingInProgress.value = false;
	}
	await sendQueued();
}

// a composer that is gone sends nothing; its draft stays with the v-model
onBeforeUnmount(() => {
	queuedDraft.value = null;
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
