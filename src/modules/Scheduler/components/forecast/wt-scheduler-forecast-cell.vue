<template>
  <wt-scheduler-forecast-cell-wrapper :collapsed="forecastCollapsed">
    <wt-scheduler-forecast-bar
      v-for="(bar, index) in bars"
      :key="index"
      v-tooltip="tooltip"
      :value="bar.value"
      :state="bar.state"
      :max="max"
      :collapsed="forecastCollapsed"
    />
  </wt-scheduler-forecast-cell-wrapper>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { useSchedulerGridState } from '../../composables/useSchedulerGridState';
import { ForecastBarState } from '../../enums/ForecastBarState';
import { getForecastState, getForecastTooltip } from '../../scripts/forecast';
import WtSchedulerForecastCellWrapper from './_internals/wt-scheduler-forecast-cell-wrapper.vue';
import WtSchedulerForecastBar from './wt-scheduler-forecast-bar.vue';

const props = defineProps<{
	/** [Claude] The day's busiest hour. */
	forecast: number;
	planned: number;
	/** [Claude] The biggest bar of the period: 100% of the height. */
	max: number;
}>();

const { t } = useI18n();

const { forecastCollapsed } = useSchedulerGridState();

const tooltip = computed(() =>
	getForecastTooltip({
		forecast: props.forecast,
		planned: props.planned,
		t,
	}),
);

const bars = computed(() => [
	{
		value: props.forecast,
		state: ForecastBarState.Target,
	},
	{
		value: props.planned,
		state: getForecastState({
			planned: props.planned,
			forecast: props.forecast,
		}),
	},
]);
</script>
