<template>
  <div class="wt-scheduler-agent">
    <wt-checkbox
      v-model:selected="selected"
      :disabled="disabled"
    />
    <div class="wt-scheduler-agent__info">
      <wt-avatar
        :username="agent.name"
        :size="ComponentSize.SM"
      />
      <span class="wt-scheduler-agent__name typo-body-2-bold">{{ agent.name }}</span>
    </div>
    <wt-button
      :disabled="disabled"
      :color="ButtonColor.SECONDARY"
      :variant="ButtonVariant.TEXT"
      :size="ComponentSize.SM"
      icon="bucket"
      @click="emit('delete')"
    />
  </div>
</template>

<script setup lang="ts">
import type { WfmLookupEntity } from '@webitel/api-services/gen/models';

import { ButtonColor, ButtonVariant, ComponentSize } from '../../../enums';

defineProps<{
	agent: WfmLookupEntity;
	disabled?: boolean;
}>();

const selected = defineModel<boolean>('selected', {
	default: false,
});

const emit = defineEmits<{
	delete: [];
}>();
</script>

<style>
/* [Claude] QCalendar's wrapper of the row: as wide as its content and indented, so the delete icon would jump with the name. */
.q-calendar-scheduler__resource--text:has(> .wt-scheduler-agent) {
  flex: 1;
  margin-left: 0;
}

.wt-scheduler-agent {
  display: flex;
  color: var(--text-main-color);
  align-items: center;
  gap: var(--spacing-3xs);
  padding: 0 var(--spacing-xs);
}

.wt-scheduler-agent__info {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--spacing-2xs);
  min-width: 0;
}

.wt-scheduler-agent__name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
