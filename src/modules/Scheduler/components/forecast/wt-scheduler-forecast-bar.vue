<template>
  <div
    :class="`wt-scheduler-forecast-bar--${state}`"
    :style="{ height }"
    class="wt-scheduler-forecast-bar"
  >
    <span
      v-if="!collapsed"
      class="wt-scheduler-forecast-bar__value typo-body-2"
    >
      {{ value }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { ForecastBarState } from '../../enums/ForecastBarState';

const props = defineProps<{
	value: number;
	max: number;
	state: ForecastBarState;
	collapsed?: boolean;
}>();

/**
 * [Claude] The biggest bar of the period is the full height, the rest in proportion, so bars compare across the row:
 * `max` 40 → `value` 40 = 100%, 30 = 75%, 10 = 25%. `max` 0 (all bars 0) → 0%, no division by 0.
 */
const height = computed(() =>
	props.max ? `${(props.value / props.max) * 100}%` : '0%',
);
</script>

<style scoped>
.wt-scheduler-forecast-bar {
  position: relative;
  flex: 1;
  border-radius: var(--wt-scheduler-forecast-item-bar-border-radius);
}

.wt-scheduler-forecast-bar--target {
  background: var(--wt-scheduler-forecast-bar-target-color);
}

.wt-scheduler-forecast-bar--error {
  background: var(--wt-scheduler-forecast-bar-error-color);
}

.wt-scheduler-forecast-bar--warning {
  background: var(--wt-scheduler-forecast-bar-warning-color);
}

.wt-scheduler-forecast-bar--success {
  background: var(--wt-scheduler-forecast-bar-success-color);
}

.wt-scheduler-forecast-bar__value {
  position: absolute;
  right: 0;
  bottom: 100%;
  left: 0;
  margin-bottom: var(--wt-scheduler-forecast-item-gap);
  color: var(--text-main-color);
  text-align: center;
  white-space: nowrap;
}
</style>
