<template>
  <!-- [Claude] QCalendarResource, not the scheduler: the day is split into the hours of the schedule. -->
  <q-calendar-resource
    :model-value="date"
    :model-resources="agents"
    :locale="locale"
    :interval-minutes="minutesInHour"
    :interval-start="hours.start"
    :interval-count="hours.count"
    :interval-header-height="0"
    short-interval-label
    no-active-date
    :resource-min-height="0"
    :class="dayClass"
    class="wt-scheduler-day-view"
    @change="emit('change', $event)"
    @click-time="select"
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

    <template #interval-label="{ scope: { timestamp, index, label: hour } }">
      <wt-scheduler-day-header
        :date="timestamp.date"
        :month-days="index === 0 ? hours.count : 0"
        :hour="hour"
      />
      <wt-scheduler-day-forecast-cell
        v-if="forecast"
        v-bind="forecastCells[timestamp.hour]"
        :max="forecastMax"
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

    <!-- [Claude] A cell per hour, as in Figma Day: an hour of a shift is filled whole, with the pauses that start in it. -->
    <template #resource-interval="{ scope: { timestamp, resource } }">
      <!-- [Claude] `hour` is QCalendar's: after midnight it goes on past 23 on the same `date` (22:00–06:00 → hours 22–29). -->
      <slot
        name="day"
        :agent="resource"
        :date="timestamp.date"
        :hour="timestamp.hour"
      >
        <wt-scheduler-cell
          v-bind="resource.hourCells[timestamp.hour]"
          :view="SchedulerView.Day"
          :is-active="isActiveCell({ activeCell, agentId: resource.id, timestamp })"
        />
      </slot>
    </template>
  </q-calendar-resource>
</template>

<script setup lang="ts">
import { QCalendarResource } from '@quasar/quasar-ui-qcalendar/QCalendarResource';
import type { Interval } from 'date-fns';
import {
	millisecondsInMinute,
	minutesInDay,
	minutesInHour,
} from 'date-fns/constants';
import { range } from 'lodash-es';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { useSchedulerTimeZone } from '../../../composables/useSchedulerTimeZone';
import { SchedulerView } from '../../../enums/SchedulerView';
import { toAgentsWithDays } from '../../../scripts/agentsWithDays';
import { getCellSelection, isActiveCell } from '../../../scripts/cell';
import { getAgentsByTime } from '../../../scripts/forecast';
import { getDayHourCells, getDayHours } from '../../../scripts/hourCells';
import { getDayClass, getToday } from '../../../scripts/period';
import type {
	SchedulerCellClick,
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

/** [Claude] The shown day, `YYYY-MM-DD`. */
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

/** [Claude] The shown day: a weekend is red, today is blue. */
const dayClass = computed(() =>
	getDayClass({
		date: date.value,
		today: getToday(timeZone.value),
		calendar: props.calendar,
		holidays: props.holidays,
	}),
);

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

/** [Claude] The shown hours as moments in the zone: once for the day, for all the agents and the Forecast row. */
const dayHours = computed(() =>
	getDayHours({
		date: date.value,
		hours: hours.value,
		timeZone: timeZone.value,
	}),
);

/** [Claude] The agents with their hour cells of the shown day: counted here once, not in the template per cell. */
const agents = computed(() =>
	toAgentsWithDays(props.agents).map((agent) => ({
		...agent,
		hourCells: getDayHourCells({
			days: agent.days,
			date: date.value,
			dayHours: dayHours.value,
		}),
	})),
);

const select = (click: SchedulerCellClick<(typeof agents.value)[number]>) =>
	emit(
		'select',
		click.event,
		getCellSelection(
			click,
			click.scope.resource.hourCells[click.scope.timestamp.hour]?.day,
		),
	);

/** [Claude] A planned slot is 15 minutes, as the API gives it. */
const SLOT_MS = 15 * millisecondsInMinute;

/** [Claude] The forecast hours and the planned slots by their start, once for the day, not in each hour. */
const forecastByStart = computed(() => ({
	forecast: getAgentsByTime(props.forecast?.hours),
	planned: getAgentsByTime(props.planned?.slots),
}));

/** [Claude] The hour's forecast and its 4 planned slots, 0 for a slot the API left out. */
const getForecastCell = ({ start, end }: Interval<Date>) => ({
	forecast: forecastByStart.value.forecast[Number(start)] ?? 0,
	// [Claude] 09:00–10:00 → 09:00, 09:15, 09:30, 09:45.
	plannedSlots: range(Number(start), Number(end), SLOT_MS).map((slotStart) => ({
		startAt: String(slotStart),
		endAt: String(slotStart + SLOT_MS),
		agents: forecastByStart.value.planned[slotStart] ?? 0,
	})),
});

/** [Claude] The forecast cells of the shown day by QCalendar's hour (22–29 after midnight): counted once, not in the template per hour. */
const forecastCells = computed(() =>
	Object.fromEntries(
		dayHours.value.map(({ hour, hourInterval }) => [
			hour,
			getForecastCell(hourInterval),
		]),
	),
);

/**
 * [Claude] 100% of a bar's height: the biggest planned slot of the shown hours, not of the whole day
 * (the Day row has no forecast bars). Hours 9–21 with the peak at 7:00 → the peak of 9–21.
 */
const forecastMax = computed(() =>
	Math.max(
		0,
		...Object.values(forecastCells.value).flatMap((cell) =>
			cell.plannedSlots.map((slot) => slot.agents),
		),
	),
);
</script>

<style scoped>
.wt-scheduler-day-view {
  flex: 1;
  min-height: 0;
}
</style>
