<template>
  <div class="wt-scheduler-agent">
    <wt-checkbox
      v-model:selected="selectedIds"
      :value="agent.id"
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
      v-if="isDeletable"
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
	isDeletable?: boolean;
}>();

/** [Claude] The selected agents' ids: the checkbox adds or drops this agent's. */
const selectedIds = defineModel<string[]>('selectedIds', {
	default: () => [],
});

const emit = defineEmits<{
	delete: [];
}>();
</script>

<style scoped>
.wt-scheduler-agent {
  display: flex;
  flex: 1;
  color: var(--text-main-color);
  align-items: center;
  gap: var(--wt-scheduler-agent-info-gap);
  padding: 0 var(--wt-scheduler-agent-info-padding-x);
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
