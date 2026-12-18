<template>
  <div class="wt-scheduler-view-switcher">
    <wt-button
      v-for="item of views"
      :key="item"
      v-tooltip="t(`webitelUI.scheduler.view.${item}`)"
      :color="ButtonColor.SECONDARY"
      :variant="item === view ? ButtonVariant.ACTIVE : ButtonVariant.TEXT"
      :size="ComponentSize.XS"
      :icon="`calendar-${item}`"
      @click="view = item"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { ButtonColor, ButtonVariant, ComponentSize } from '../../../../enums';
import type { SchedulerView } from '../../enums/SchedulerView';

defineProps<{
	/** [Claude] The views to choose from, in order: not every page has all of them. */
	views: SchedulerView[];
}>();

const view = defineModel<SchedulerView>({
	required: true,
});

const { t } = useI18n();
</script>

<style scoped>
.wt-scheduler-view-switcher {
  display: flex;
  align-items: center;
  gap: var(--wt-scheduler-controls-group-gap);
}
</style>
