<template>
  <wt-scheduler-forecast-cell-wrapper :collapsed="collapsed">
    <template
      v-if="!collapsed"
      #top
    >
      <div class="wt-scheduler-day-forecast-cell__forecast typo-body-2">
        {{ forecast }}
      </div>
    </template>

    <!-- [Claude] The tooltip is on the wrapper, the whole height: a bar of 0 planned has no height to hover. -->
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
        :collapsed="collapsed"
      />
    </div>
  </wt-scheduler-forecast-cell-wrapper>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { useSchedulerTimeZone } from '../../../composables/useSchedulerTimeZone';
import { getForecastState } from '../../../scripts/forecast';
import { formatTimeRange } from '../../../scripts/period';
import WtSchedulerForecastCellWrapper from '../../forecast/_internals/wt-scheduler-forecast-cell-wrapper.vue';
import WtSchedulerForecastBar from '../../forecast/wt-scheduler-forecast-bar.vue';

/** [Claude] Figma «Forecast Bar Cell» of Day: under an hour, the hour's forecast as a number and a planned bar per 15 minutes. */
const props = defineProps<{
	/** [Claude] The agents the hour needs. */
	forecast: number;
	/** [Claude] The hour's 15 minutes with the agents on a shift and not on a pause; `getForecastCell` of the Day view. */
	plannedSlots: {
		startAt: string;
		endAt: string;
		agents: number;
	}[];
	/** [Claude] The biggest bar of the shown day: 100% of the height. */
	max: number;
	collapsed?: boolean;
}>();

const { t } = useI18n();

const timeZone = useSchedulerTimeZone();

/**
 * [Claude] A bar per 15 minutes, counted once, not in the template per bar;
 * the tooltip in two lines (it keeps `\n`): the 15 minutes, then the forecast and the planned agents.
 */
const bars = computed(() =>
	props.plannedSlots.map((slot) => ({
		startAt: slot.startAt,
		value: slot.agents,
		state: getForecastState({
			planned: slot.agents,
			forecast: props.forecast,
		}),
		tooltip: `${formatTimeRange(slot, timeZone.value)}\n${t('webitelUI.scheduler.forecast')}: ${props.forecast} / ${t('webitelUI.scheduler.planned')}: ${slot.agents}`,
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
