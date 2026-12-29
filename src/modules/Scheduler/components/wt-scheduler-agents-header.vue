<template>
  <div class="wt-scheduler-agents-header">
    <wt-checkbox
      :selected="!!selectedIds.length"
      :disabled="!Number(total)"
      @update:selected="toggleAll"
    />
    <span class="wt-scheduler-agents-header__count typo-body-2">
      <template v-if="selectedIds.length">
        <span class="typo-body-2-bold">{{ selectedIds.length }}</span> {{ t('webitelUI.scheduler.selectedOf') }} <span class="typo-body-2-bold">{{ total }}</span>
      </template>
      <template v-else>
        {{ t('objects.agent.agent', 2) }} <span class="typo-body-2-bold">{{ total }}</span>
      </template>
    </span>
    <wt-button
      v-if="selectedIds.length"
      :color="ButtonColor.SECONDARY"
      :variant="ButtonVariant.TEXT"
      :size="ComponentSize.SM"
      icon="clear"
      @click="selectedIds = []"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { ButtonColor, ButtonVariant, ComponentSize } from '../../../enums';

defineProps<{
	/** [Claude] Agents that match the filters, on all pages. */
	total?: string;
}>();

const selectedIds = defineModel<string[]>('selectedIds', {
	default: () => [],
});

/** [Claude] No agent selected: `wt-scheduler` selects all the loaded ones (it has them). */
const emit = defineEmits<{
	selectAll: [];
}>();

const { t } = useI18n();

/** [Claude] Figma Header «Selection=Some»: the checkbox is on while any agent is selected, and a click drops them all. */
const toggleAll = () => {
	if (selectedIds.value.length) {
		selectedIds.value = [];
	} else {
		emit('selectAll');
	}
};
</script>

<style scoped>
.wt-scheduler-agents-header {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--wt-scheduler-header-agent-area-gap);
  padding: 0 var(--wt-scheduler-header-agent-area-padding);
  color: var(--text-main-color);
}

.wt-scheduler-agents-header__count {
  flex: 1;
  text-align: start;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
