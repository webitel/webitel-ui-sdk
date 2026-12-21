<template>
  <div class="wt-scheduler-agents-header">
    <wt-checkbox
      :selected="!!selected.length"
      @update:selected="toggleAll"
    />
    <span class="wt-scheduler-agents-header__count typo-body-2">
      <template v-if="selected.length">
        <span class="typo-body-2-bold">{{ selected.length }}</span> {{ t('webitelUI.scheduler.selectedOf') }} <span class="typo-body-2-bold">{{ total }}</span>
      </template>
      <template v-else>
        {{ t('objects.agent.agent', 2) }} <span class="typo-body-2-bold">{{ total }}</span>
      </template>
    </span>
    <wt-button
      v-if="selected.length"
      :color="ButtonColor.SECONDARY"
      :variant="ButtonVariant.TEXT"
      :size="ComponentSize.SM"
      icon="clear"
      @click="selected = []"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { ButtonColor, ButtonVariant, ComponentSize } from '../../../enums';

const { t } = useI18n();

defineProps<{
	/** [Claude] Agents that match the filters, on all pages. */
	total?: string;
}>();

/** [Claude] The selected agents' ids. */
const selected = defineModel<string[]>('selected', {
	default: () => [],
});

/** [Claude] No agent selected: the view selects all the loaded ones (it has them). */
const emit = defineEmits<{
	selectAll: [];
}>();

/** [Claude] Figma Header «Selection=Some»: the checkbox is on while any agent is selected, and a click drops them all. */
const toggleAll = () => {
	if (selected.value.length) {
		selected.value = [];
	} else {
		emit('selectAll');
	}
};
</script>

<style>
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
