<template>
  <!-- [Claude] Figma "Forecast Bar Item": the value above a bar; its height is a % of the highest bar, 0 % has no bar. -->
  <div
    class="forecast-bar-item"
    :class="`forecast-bar-item--${state}`"
  >
    <span class="forecast-bar-item__value typo-body-2">
      {{ value }}
    </span>
    <span
      v-if="percent > 0"
      class="forecast-bar-item__bar"
      :style="{ '--forecast-bar-item-percent': percent }"
    />
  </div>
</template>

<script setup lang="ts">
import type { SchedulerForecastState } from '../../../../../enums/SchedulerForecastState/SchedulerForecastState';

defineProps<{
	value: number;
	percent: number;
	state: SchedulerForecastState;
}>();
</script>

<style scoped>
.forecast-bar-item {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: var(--spacing-3xs);
  min-width: 0;
}

.forecast-bar-item__value {
  text-align: center;
}

.forecast-bar-item__bar {
  height: max(
    var(--forecast-item-min-height),
    calc(var(--forecast-item-max-height) * var(--forecast-bar-item-percent) / 100)
  );
  border-radius: var(--border-radius) var(--border-radius) 0 0;
}

.forecast-bar-item--forecast .forecast-bar-item__bar {
  background: var(--forecast-item-forecast-color);
}

.forecast-bar-item--error .forecast-bar-item__bar {
  background: var(--forecast-item-error-color);
}

.forecast-bar-item--warning .forecast-bar-item__bar {
  background: var(--forecast-item-warning-color);
}

.forecast-bar-item--success .forecast-bar-item__bar {
  background: var(--forecast-item-success-color);
}
</style>
