<template>
  <wt-scheduler-forecast-cell-wrapper>
    <template
      v-if="!collapsed"
      #top
    >
      <div class="wt-scheduler-day-forecast-cell__forecast typo-body-2">
        {{ forecast }}
      </div>
    </template>

    <wt-tooltip
      v-for="slot of plannedSlots"
      :key="slot.startAt"
    >
      <template #activator>
        <wt-scheduler-forecast-bar
          :value="slot.agents"
          :max="max"
          :state="getForecastState({ planned: slot.agents, forecast })"
          :collapsed="collapsed"
        />
      </template>
      <div>{{ formatTimeRange(slot) }}</div>
      <div>
        {{ t('webitelUI.scheduler.forecast') }}: {{ forecast }} / {{ t('webitelUI.scheduler.planned') }}: {{ slot.agents }}
      </div>
    </wt-tooltip>
  </wt-scheduler-forecast-cell-wrapper>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { getForecastState } from '../../../scripts/forecast';
import { formatTimeRange } from '../../../scripts/period';
import WtSchedulerForecastCellWrapper from '../../forecast/_internals/wt-scheduler-forecast-cell-wrapper.vue';
import WtSchedulerForecastBar from '../../forecast/wt-scheduler-forecast-bar.vue';

/** [Claude] Figma «Forecast Bar Cell» of Day: under an hour, the hour's forecast as a number and a planned bar per 15 minutes. */
defineProps<{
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
</script>

<style scoped>
.wt-scheduler-day-forecast-cell__forecast {
  color: var(--text-main-color);
  text-align: center;
}
</style>
