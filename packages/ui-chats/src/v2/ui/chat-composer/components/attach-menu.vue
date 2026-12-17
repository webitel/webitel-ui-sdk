<template>
  <wt-context-menu
    class="attach-menu"
    :options="options"
    :disabled="props.disabled"
    min-width="0"
    @click="emit('select', $event.option.kind)"
  >
    <template #activator="{ toggle }">
      <wt-button
        class="chat-composer__attach"
        icon="attach"
        color="secondary"
        variant="text"
        size="sm"
        :disabled="props.disabled"
        :title="t('composer.attach')"
        data-test="chat-attach-button"
        @click="toggle"
      />
    </template>
    <template #option="{ icon, text, kind }">
      <span
        class="attach-menu__option"
        :data-test="`chat-attach-menu-${kind}`"
      >
        <wt-icon :icon="icon" />
        {{ text }}
      </span>
    </template>
  </wt-context-menu>
</template>

<script setup lang="ts">
import { WtButton, WtContextMenu, WtIcon } from '@webitel/ui-sdk/components';
import { computed } from 'vue';

import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';
import type { AttachKind } from '../../../types';

const props = defineProps<{
	disabled?: boolean;
}>();

const emit = defineEmits<{
	select: [
		kind: AttachKind,
	];
}>();

const { t, tShared } = useChatsV2I18n();

const options = computed<
	Array<{
		kind: AttachKind;
		icon: string;
		text: string;
	}>
>(() => [
	{
		kind: 'media',
		icon: 'preview-tag-image',
		text: t('attach.photoVideo'),
	},
	{
		kind: 'files',
		icon: 'docs',
		text: tShared('vocabulary.file'),
	},
]);
</script>

<style scoped>
.attach-menu__option {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  white-space: nowrap;
}
</style>
