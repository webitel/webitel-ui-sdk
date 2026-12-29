<template>
  <section class="chat-thread">
    <chat-history
      class="chat-thread__history"
      :thread="props.thread"
      :messages="props.messages"
      :self-member-id="props.selfMemberId"
      :thread-id="props.threadId"
      :read-states="props.readStates"
      :mode="props.mode"
      :has-more="props.hasMore"
      :on-load-more="props.onLoadMore"
      :on-retry="props.onRetry"
      :resolve-avatar-url="props.resolveAvatarUrl"
      :time-zone="props.timeZone"
      @seen="emit('seen', $event)"
    >
      <template
        v-if="slots['history-end']"
        #history-end
      >
        <slot name="history-end" />
      </template>
    </chat-history>
    <!-- keyed by thread: switching chats drops the draft and any pending state -->
    <chat-composer
      v-if="props.mode === ChatThreadMode.Active"
      :key="chatId"
      ref="composer"
      class="chat-thread__composer"
      :on-send="props.onSend"
      :on-attach="props.onAttach"
      :actions="props.actions"
      :submit-on-enter="props.submitOnEnter"
      :disabled="props.disabled"
      v-bind="draftBinding()"
    >
      <template #actions="slotProps">
        <slot
          name="actions"
          v-bind="slotProps"
        />
      </template>
    </chat-composer>
  </section>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, useTemplateRef } from 'vue';

import {
	ChatComposerAction,
	type ChatComposerSlotProps,
	type ChatHistoryMessage,
	ChatThreadMode,
	type ChatThreadProps,
} from '../../types';
import ChatComposer from '../chat-composer/chat-composer.vue';
import ChatHistory from '../chat-history/chat-history.vue';

const props = withDefaults(defineProps<ChatThreadProps>(), {
	mode: ChatThreadMode.Active,
	hasMore: false,
	actions: () => [
		ChatComposerAction.Attach,
		ChatComposerAction.Emoji,
		ChatComposerAction.Send,
	],
	submitOnEnter: true,
	disabled: false,
	draft: undefined,
});

const emit = defineEmits<{
	seen: [
		message: ChatHistoryMessage,
	];
	'update:draft': [
		draft: string,
	];
}>();

const slots = defineSlots<{
	actions?: (props: ChatComposerSlotProps) => unknown;
	'history-end'?: () => unknown;
}>();

// [Claude] the chat the composer is keyed by; `threadId` when there is no thread
const chatId = computed(() =>
	props.thread ? props.thread.id : props.threadId,
);

const instance = getCurrentInstance();

// Forward the draft only when the app binds v-model:draft; otherwise the
// composer keeps its own, which the :key above resets per thread. Binding is
// read from the vnode, not the value: drafts[thread.id] is undefined until
// the operator types. Called from render, so it follows each parent render.
function draftBinding() {
	const bound = instance?.vnode.props ?? {};
	const isControlled = 'draft' in bound || 'onUpdate:draft' in bound;
	return isControlled
		? {
				draft: props.draft ?? '',
				'onUpdate:draft': (value: string) => emit('update:draft', value),
			}
		: {};
}

const composer = useTemplateRef<InstanceType<typeof ChatComposer>>('composer');

defineExpose({
	/**
	 * Empties the composer's draft, keeping the focus where it is.
	 * Does nothing while there is no composer (not in active mode).
	 */
	clear: () => composer.value?.clear(),
	/**
	 * Puts the focus in the composer's field.
	 * Does nothing while there is no composer (not in active mode).
	 */
	focus: () => composer.value?.focus(),
	/**
	 * Whether the focus is in the composer's field; false while there is no
	 * composer (not in active mode).
	 */
	isFocused: (): boolean => composer.value?.isFocused() ?? false,
});
</script>

<style scoped>
.chat-thread {
  display: flex;
  flex-direction: column;
  gap: var(--wt-ws-chat-window-sizes-root-gap);
  min-height: 0;
  height: 100%;
}

.chat-thread__history {
  flex: 1;
  min-height: 0;
}

.chat-thread__composer {
  flex: 0 0 auto;
  max-height: 50%;
}
</style>
