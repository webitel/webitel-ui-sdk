<template>
  <!-- [Claude] QCalendarResource, not the scheduler: the day is split into the hours of the schedule. -->
  <q-calendar-resource
    :model-value="date"
    :model-resources="getAgents"
    :locale="locale"
    :interval-minutes="minutesInHour"
    :interval-start="hours.start"
    :interval-count="hours.count"
    :interval-header-height="0"
    short-interval-label
    no-active-date
    @click-time="select"
    @change="emit('change', $event)"
    :resource-min-height="0"
    :class="{
      'wt-scheduler-weekend': isWeekend({ date, calendar, holidays }),
      'wt-scheduler-today': date === getToday(),
    }"
    class="wt-scheduler-day-view"
  >
    <template #head-resources>
      <wt-scheduler-agents-header
        v-model:selected="selected"
        :total="total"
        @select-all="emit('selectAll')"
      />
      <wt-scheduler-forecast-label
        v-if="forecast"
        v-model:collapsed="forecastCollapsed"
      />
    </template>

    <template #interval-label="{ scope: { timestamp, index, label: hour } }">
      <wt-scheduler-day-header
        :date="timestamp.date"
        :month-days="index === 0 ? hours.count : 0"
        :hour="hour"
      />
      <wt-scheduler-day-forecast-cell
        v-if="forecast"
        v-bind="getForecastCell(timestamp)"
        :max="forecastByStart.max"
        :collapsed="forecastCollapsed"
      />
    </template>

    <template #resource-label="{ scope: { resource: agent, resourceIndex } }">
      <wt-scheduler-agent
        v-model:selected="selected"
        :agent="agent"
      />
      <!-- [Claude] On the last agent: once it is in view, the next page of agents is asked for. -->
      <wt-intersection-observer
        v-if="resourceIndex === getAgents.length - 1"
        :can-load-more="next"
        @next="emit('next')"
      />
    </template>

    <!-- [Claude] A cell per hour, as in Figma Day: an hour of a shift is filled whole, with the pauses that start in it. -->
    <template #resource-interval="{ scope: { timestamp, resource } }">
      <slot
        name="day"
        :agent="resource"
        :date="timestamp.date"
        :hour="timestamp.hour"
      >
        <wt-scheduler-cell
          v-bind="getHourDay(resource.days, timestamp)"
          :view="SchedulerView.Day"
          :is-active="isActiveCell(activeCell, resource.id, timestamp)"
        />
      </slot>
    </template>
  </q-calendar-resource>
</template>

<script setup lang="ts">
import { QCalendarResource } from '@quasar/quasar-ui-qcalendar/QCalendarResource';
import {
	millisecondsInMinute,
	minutesInDay,
	minutesInHour,
} from 'date-fns/constants';
import { range } from 'lodash-es';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { SchedulerView } from '../../../enums/SchedulerView';
import { getAgentDays } from '../../../scripts/agentDays';
import { getCellSelection, isActiveCell } from '../../../scripts/cell';
import { getAgentsByTime } from '../../../scripts/forecast';
import { getHour, getHourDay } from '../../../scripts/hourDay';
import { getToday, isWeekend } from '../../../scripts/period';
import type {
	SchedulerCellClick,
	SchedulerCellTimestamp,
	SchedulerGridEmits,
	SchedulerGridProps,
} from '../../../types/Scheduler';
import WtSchedulerCell from '../../cell/wt-scheduler-cell.vue';
import WtSchedulerForecastLabel from '../../forecast/wt-scheduler-forecast-label.vue';
import WtSchedulerAgent from '../../wt-scheduler-agent.vue';
import WtSchedulerAgentsHeader from '../../wt-scheduler-agents-header.vue';
import WtSchedulerDayForecastCell from './wt-scheduler-day-forecast-cell.vue';
import WtSchedulerDayHeader from './wt-scheduler-day-header.vue';

const props = defineProps<SchedulerGridProps>();

const emit = defineEmits<SchedulerGridEmits>();

const select = (click: SchedulerCellClick) =>
	emit(
		'select',
		click.event,
		getCellSelection(
			click,
			getHourDay(click.scope.resource.days, click.scope.timestamp).day,
		),
	);

/** [Claude] The shown day, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

/** [Claude] The ids of the agents checked in the agents column. */
const selected = defineModel<string[]>('selected', {
	default: () => [],
});

const { locale } = useI18n();

const getAgents = computed(() => getAgentDays(props.agents));

/** [Claude] `startTimeAt – endTimeAt`: `540 – 1260` → `{ start: 9, count: 12 }`, none → `{ start: 0, count: 24 }`, `1320 – 360` → `{ start: 22, count: 8 }`. */
const hours = computed(() => {
	const start = Math.floor(
		Number(props.schedule?.startTimeAt ?? 0) / minutesInHour,
	);
	const end = Math.ceil(
		Number(props.schedule?.endTimeAt ?? minutesInDay) / minutesInHour,
	);
	return {
		start,
		count:
			end > start ? end - start : end - start + minutesInDay / minutesInHour,
	};
});

/** [Claude] A planned slot is 15 minutes, as the API gives it. */
const SLOT_MS = 15 * millisecondsInMinute;

/** [Claude] The Forecast row is collapsed: bars without numbers. */
const forecastCollapsed = defineModel<boolean>('forecastCollapsed', {
	default: false,
});

/**
 * [Claude] The forecast hours and the planned slots by their start, once for the day, not in each hour;
 * `max` — the biggest planned slot (100% of a bar's height: the Day row has no forecast bars).
 */
const forecastByStart = computed(() => {
	const planned = getAgentsByTime(props.planned?.slots);
	return {
		forecast: getAgentsByTime(props.forecast?.hours),
		planned,
		max: Math.max(0, ...Object.values(planned)),
	};
});

/** [Claude] The hour's forecast and its 4 planned slots, 0 for a slot the API left out. */
const getForecastCell = ({ date, hour }: SchedulerCellTimestamp) => {
	const { start, end } = getHour(date, hour);
	return {
		forecast: forecastByStart.value.forecast[Number(start)] ?? 0,
		// [Claude] 09:00–10:00 → 09:00, 09:15, 09:30, 09:45.
		plannedSlots: range(Number(start), Number(end), SLOT_MS).map(
			(slotStart) => ({
				startAt: String(slotStart),
				endAt: String(slotStart + SLOT_MS),
				agents: forecastByStart.value.planned[slotStart] ?? 0,
			}),
		),
	};
};
</script>

<style scoped>
.wt-scheduler-day-view {
  flex: 1;
  min-height: 0;
}
</style>
