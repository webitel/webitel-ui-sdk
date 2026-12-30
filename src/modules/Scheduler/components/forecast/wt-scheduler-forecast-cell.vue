<template>
  <wt-scheduler-forecast-cell-wrapper :collapsed="collapsed">
    <wt-scheduler-forecast-bar
      v-for="(bar, index) in bars"
      :key="index"
      v-tooltip="tooltip"
      :value="bar.value"
      :state="bar.state"
      :max="max"
      :collapsed="collapsed"
    />
  </wt-scheduler-forecast-cell-wrapper>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { ForecastBarState } from '../../enums/ForecastBarState';
import { getForecastState } from '../../scripts/forecast';
import WtSchedulerForecastCellWrapper from './_internals/wt-scheduler-forecast-cell-wrapper.vue';
import WtSchedulerForecastBar from './wt-scheduler-forecast-bar.vue';

/** [Claude] Figma «Forecast Bar Cell» of Week and Month: under a day, the forecast bar (gray) and the planned one. */
const props = defineProps<{
	/** [Claude] The agents the day needs: its busiest hour. */
	forecast: number;
	/** [Claude] The agents with a shift on the day. */
	planned: number;
	/** [Claude] The biggest bar of the shown period: 100% of the height. */
	max: number;
	collapsed?: boolean;
}>();

const { t } = useI18n();

/** [Claude] The same text over both bars of the day. */
const tooltip = computed(
	() =>
		`${t('webitelUI.scheduler.forecast')}: ${props.forecast} / ${t('webitelUI.scheduler.planned')}: ${props.planned}`,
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
