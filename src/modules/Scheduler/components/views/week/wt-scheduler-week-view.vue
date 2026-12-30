<template>
  <q-calendar-scheduler
    :model-value="date"
    :model-resources="agents"
    :locale="locale"
    :view="SchedulerView.Week"
    :weekdays="weekdays"
    :weekday-class="getScopeDayClass"
    :day-class="getScopeDayClass"
    no-active-date
    :resource-min-height="0"
    class="wt-scheduler-week-view"
    @change="emit('change', $event)"
    @click-day-resource="select"
  >
    <template #head-resources>
      <wt-scheduler-agents-header
        v-model:selected-ids="selectedIds"
        :total="total"
        @select-all="emit('selectAll')"
      />
      <wt-scheduler-forecast-label
        v-if="forecast"
        v-model:collapsed="forecastCollapsed"
      />
    </template>

    <template #head-day="{ scope: { timestamp } }">
      <wt-scheduler-week-header
        :date="timestamp.date"
        :month-days="getMonthDays({ date: timestamp.date, view: SchedulerView.Week, around: date })"
      />
      <wt-scheduler-forecast-cell
        v-if="forecast"
        :forecast="forecastDays.forecast[timestamp.date] ?? 0"
        :planned="forecastDays.planned[timestamp.date] ?? 0"
        :max="forecastDays.max"
        :collapsed="forecastCollapsed"
      />
    </template>

    <template #resource-label="{ scope: { resource: agent, resourceIndex } }">
      <wt-scheduler-agent
        v-model:selected-ids="selectedIds"
        :agent="agent"
        :is-deletable="!!schedule"
      />
      <!-- [Claude] On the last agent: once it is in view, the next page of agents is asked for. -->
      <wt-intersection-observer
        v-if="resourceIndex === agents.length - 1"
        :can-load-more="next"
        :loading="loading"
        @next="emit('loadMore')"
      />
    </template>

    <template #day="{ scope: { timestamp, resource } }">
      <slot
        name="day"
        :agent="resource"
        :date="timestamp.date">
        <wt-scheduler-cell
          :day="resource.days[timestamp.date]"
          :view="SchedulerView.Week"
          :is-active="isActiveCell({ activeCell, agentId: resource.id, timestamp })"
        />
      </slot>
    </template>
  </q-calendar-scheduler>
</template>

<script setup lang="ts">
import { QCalendarScheduler } from '@quasar/quasar-ui-qcalendar/QCalendarScheduler';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { useSchedulerTimeZone } from '../../../composables/useSchedulerTimeZone';
import { SchedulerView } from '../../../enums/SchedulerView';
import { toAgentsWithDays } from '../../../scripts/agentsWithDays';
import { getCellSelection, isActiveCell } from '../../../scripts/cell';
import { getForecastByDays } from '../../../scripts/forecast';
import {
	getDayClass,
	getMonthDays,
	getToday,
	weekdays,
} from '../../../scripts/period';
import type {
	SchedulerCellClick,
	SchedulerDayScope,
	SchedulerGridEmits,
	SchedulerGridProps,
} from '../../../types/Scheduler';
import WtSchedulerCell from '../../cell/wt-scheduler-cell.vue';
import WtSchedulerForecastCell from '../../forecast/wt-scheduler-forecast-cell.vue';
import WtSchedulerForecastLabel from '../../forecast/wt-scheduler-forecast-label.vue';
import WtSchedulerAgent from '../../wt-scheduler-agent.vue';
import WtSchedulerAgentsHeader from '../../wt-scheduler-agents-header.vue';
import WtSchedulerWeekHeader from './wt-scheduler-week-header.vue';

const props = defineProps<SchedulerGridProps>();

/** [Claude] Any day of the shown week, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

const selectedIds = defineModel<string[]>('selectedIds', {
	default: () => [],
});

/** [Claude] The Forecast row is collapsed: bars without numbers. */
const forecastCollapsed = defineModel<boolean>('forecastCollapsed', {
	default: false,
});

const emit = defineEmits<SchedulerGridEmits>();

const { locale } = useI18n();

const timeZone = useSchedulerTimeZone();

const agents = computed(() => toAgentsWithDays(props.agents));

const select = (click: SchedulerCellClick) =>
	emit('select', click.event, getCellSelection(click));

/** [Claude] Once for the week, not in each day's cell. */
const forecastDays = computed(() =>
	getForecastByDays({
		forecast: props.forecast?.days,
		planned: props.planned?.days,
	}),
);

/** [Claude] A computed, not per cell: the calendar (its zone) comes with the agents, after the first render. */
const today = computed(() => getToday(timeZone.value));

/** [Claude] QCalendar's `weekday-class` (the header) and `day-class` (the cells): a weekend is red, today's date is blue. */
const getScopeDayClass = ({ scope }: SchedulerDayScope) =>
	getDayClass({
		date: scope.timestamp.date,
		today: today.value,
		calendar: props.calendar,
		holidays: props.holidays,
	});
</script>

<style scoped>
.wt-scheduler-week-view {
  flex: 1;
  min-height: 0;
}
</style>
