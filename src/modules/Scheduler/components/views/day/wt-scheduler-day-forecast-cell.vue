<template>
  <wt-scheduler-forecast-cell-wrapper :collapsed="forecastCollapsed">
    <template
      v-if="!forecastCollapsed"
      #top
    >
      <div class="wt-scheduler-day-forecast-cell__forecast typo-body-2">
        {{ forecast }}
      </div>
    </template>

    <!-- [Claude] Tooltip on the full-height wrapper: a bar of 0 has no height to hover. -->
    <div
      v-for="bar of bars"
      :key="bar.startAt"
      v-tooltip="bar.tooltip"
      class="wt-scheduler-day-forecast-cell__wrapper"
    >
      <wt-scheduler-forecast-bar
        :value="bar.value"
        :max="max"
        :state="bar.state"
        :collapsed="forecastCollapsed"
      />
    </div>
  </wt-scheduler-forecast-cell-wrapper>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { useSchedulerGridState } from '../../../composables/useSchedulerGridState';
import { useSchedulerTimeZone } from '../../../composables/useSchedulerTimeZone';
import {
	getForecastState,
	getForecastTooltip,
} from '../../../scripts/forecast';
import { formatTimeRange } from '../../../scripts/period';
import WtSchedulerForecastCellWrapper from '../../forecast/_internals/wt-scheduler-forecast-cell-wrapper.vue';
import WtSchedulerForecastBar from '../../forecast/wt-scheduler-forecast-bar.vue';

const props = defineProps<{
	forecast: number;
	/** [Claude] 15-minute slots: agents on a shift and not on a pause. */
	plannedSlots: {
		startAt: string;
		endAt: string;
		agents: number;
	}[];
	/** [Claude] The biggest bar of the day: 100% of the height. */
	max: number;
}>();

const { t } = useI18n();

const timeZone = useSchedulerTimeZone();

const { forecastCollapsed } = useSchedulerGridState();

/** [Claude] The tooltip keeps `\n`: time on the first line, numbers on the second. */
const bars = computed(() =>
	props.plannedSlots.map((slot) => ({
		startAt: slot.startAt,
		value: slot.agents,
		state: getForecastState({
			planned: slot.agents,
			forecast: props.forecast,
		}),
		tooltip: `${formatTimeRange({
			...slot,
			timeZone: timeZone.value,
		})}\n${getForecastTooltip({
			forecast: props.forecast,
			planned: slot.agents,
			t,
		})}`,
	})),
);
</script>

<style scoped>
.wt-scheduler-day-forecast-cell__forecast {
  color: var(--text-main-color);
  text-align: center;
}

.wt-scheduler-day-forecast-cell__wrapper {
  display: flex;
  flex: 1;
  align-self: stretch;
  align-items: flex-end;
}
</style>
