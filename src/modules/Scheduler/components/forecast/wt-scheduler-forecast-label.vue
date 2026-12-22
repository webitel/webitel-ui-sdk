<template>
  <div
    :class="{ 'wt-scheduler-forecast-label--collapsed': collapsed }"
    class="wt-scheduler-forecast-label"
  >
    <span class="typo-body-2-bold">
      {{ t('webitelUI.scheduler.forecast') }}
    </span>
    <wt-icon-btn
      :icon="collapsed ? 'arrow-right' : 'arrow-down'"
      :size="ComponentSize.SM"
      @click="collapsed = !collapsed"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { ComponentSize } from '../../../../enums';

/** [Claude] Figma «Forecast Bar Label»: the arrow collapses the forecast row (bars without numbers) and expands it. */
const collapsed = defineModel<boolean>('collapsed', {
	default: false,
});

const { t } = useI18n();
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
