<template>
  <div class="wt-scheduler-agent">
    <wt-checkbox v-model:selected="isSelected" />
    <div class="wt-scheduler-agent__info">
      <wt-avatar
        :username="agent.name"
        :size="ComponentSize.SM"
      />
      <span class="wt-scheduler-agent__name typo-body-2-bold">{{ agent.name }}</span>
    </div>
    <wt-button
      v-if="canDelete"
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
import { computed } from 'vue';

import WtAvatar from '../../../components/wt-avatar/wt-avatar.vue';
import WtButton from '../../../components/wt-button/wt-button.vue';
import WtCheckbox from '../../../components/wt-checkbox/wt-checkbox.vue';
import { ButtonColor, ButtonVariant, ComponentSize } from '../../../enums';
import { useSchedulerGridState } from '../composables/useSchedulerGridState';

const props = defineProps<{
	agent: WfmLookupEntity;
	canDelete?: boolean;
}>();

const emit = defineEmits<{
	delete: [];
}>();

const { selectedIds } = useSchedulerGridState();

/** [Claude] A boolean, not the whole `selectedIds`: a click re-renders only the agents that changed. */
const isSelected = computed({
	get: () => !!props.agent.id && selectedIds.value.includes(props.agent.id),
	set: (selected: boolean) => {
		const others = selectedIds.value.filter((id) => id !== props.agent.id);
		selectedIds.value =
			selected && props.agent.id
				? [
						...others,
						props.agent.id,
					]
				: others;
	},
});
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
