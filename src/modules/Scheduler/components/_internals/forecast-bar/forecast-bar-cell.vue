<template>
  <div class="forecast-bar-cell">
    <span
      v-if="cell?.hourForecast != null"
      class="forecast-bar-cell__hour typo-body-2"
    >
      {{ cell.hourForecast }}
    </span>
    <div class="forecast-bar-cell__bars typo-body-2">
      <forecast-bar-item
        v-for="(bar, index) of cell?.bars"
        :key="index"
        v-tooltip.top="t('webitelUI.scheduler.forecast.tooltip', bar.tooltip)"
        :value="bar.value"
        :percent="bar.percent"
        :state="bar.state"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import type {
	SchedulerForecastBar,
	SchedulerForecastCell,
} from '../../../types/scheduler.types';
import ForecastBarItem from './forecast-bar-item.vue';

defineProps<{
	/** [Claude] A cell of the page, with the height of each bar in % of the highest one. */
	cell?: Omit<SchedulerForecastCell, 'bars'> & {
		bars: (SchedulerForecastBar & {
			percent: number;
		})[];
	};
}>();

const { t } = useI18n();
</script>

<style scoped>
.forecast-bar-cell {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-3xs);
  padding: var(--spacing-3xs);
}

.forecast-bar-cell__hour {
  text-align: center;
}

/*
  [Claude] The bars of every cell take the room of the highest bar and its value (1lh of
  typo-body-2), so the cells of a row are equal whatever their bars.
*/
.forecast-bar-cell__bars {
  display: flex;
  align-items: flex-end;
  gap: var(--spacing-3xs);
  height: calc(var(--forecast-item-max-height) + 1lh + var(--spacing-3xs));
  overflow: hidden;
}
</style>
