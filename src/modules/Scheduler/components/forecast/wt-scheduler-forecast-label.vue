<template>
  <div
    :class="{ 'wt-scheduler-forecast-label--collapsed': forecastCollapsed }"
    class="wt-scheduler-forecast-label"
  >
    <span class="typo-body-2-bold">
      {{ t('webitelUI.scheduler.forecast') }}
    </span>
    <wt-icon-btn
      :icon="forecastCollapsed ? 'arrow-right' : 'arrow-down'"
      :size="ComponentSize.SM"
      @click="forecastCollapsed = !forecastCollapsed"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import WtIconBtn from '../../../../components/wt-icon-btn/wt-icon-btn.vue';
import { ComponentSize } from '../../../../enums';
import { useSchedulerGridState } from '../../composables/useSchedulerGridState';

const { t } = useI18n();

const { forecastCollapsed } = useSchedulerGridState();
</script>

<style scoped>
.wt-scheduler-forecast-label {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--wt-scheduler-forecast-label-gap);
  height: var(--wt-scheduler-forecast-row-height);
  padding: var(--wt-scheduler-forecast-label-padding);
  border-top: var(--calendar-border);
  color: var(--text-main-color);
}

.wt-scheduler-forecast-label--collapsed {
  height: var(--wt-scheduler-forecast-row-collapsed-height);
}
</style>
