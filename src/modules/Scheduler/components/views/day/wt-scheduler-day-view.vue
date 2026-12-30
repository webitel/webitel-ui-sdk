<template>
  <!-- [Claude] QCalendarResource, not the scheduler: the day is split into hours. -->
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
      <wt-scheduler-head-resources
        :total="total"
        :has-forecast="!!forecast"
        @select-all="emit('selectAll')"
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
      />
    </template>

    <template #resource-label="{ scope: { resource: agent, resourceIndex } }">
      <wt-scheduler-resource-label
        :agent="agent"
        :can-delete="!!schedule"
        :can-load-more="resourceIndex === agents.length - 1 && next"
        @load-more="emit('loadMore')"
      />
    </template>

    <template #resource-interval="{ scope: { timestamp, resource } }">
      <!-- [Claude] Past midnight QCalendar's `hour` goes on past 23 on the same `date` (22:00–06:00 → 22–29). -->
      <wt-scheduler-cell
        v-if="resource.hourCells[timestamp.hour]"
        v-bind="resource.hourCells[timestamp.hour]"
        :view="SchedulerView.Day"
        :agent-id="resource.id"
        :date="timestamp.date"
        :hour="timestamp.hour"
      />
    </template>
  </q-calendar-resource>
</template>

<script setup lang="ts">
import { QCalendarResource } from '@quasar/quasar-ui-qcalendar/QCalendarResource';
import { getToday } from '@webitel/api-services/utils';
import { getDay, type Interval, parseISO } from 'date-fns';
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
import { getCellSelection } from '../../../scripts/cell';
import { getAgentsByTime } from '../../../scripts/forecast';
import { getDayHourCells, getDayHours } from '../../../scripts/hourCells';
import { getDayClass, getHolidayDays } from '../../../scripts/period';
import type {
	SchedulerAgent,
	SchedulerCellClick,
	SchedulerGridEmits,
	SchedulerViewProps,
} from '../../../types/Scheduler';
import WtSchedulerCell from '../../cell/wt-scheduler-cell.vue';
import WtSchedulerHeadResources from '../_internals/wt-scheduler-head-resources.vue';
import WtSchedulerResourceLabel from '../_internals/wt-scheduler-resource-label.vue';
import WtSchedulerDayForecastCell from './wt-scheduler-day-forecast-cell.vue';
import WtSchedulerDayHeader from './wt-scheduler-day-header.vue';

const props = defineProps<SchedulerViewProps>();

/** [Claude] The shown day, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

const emit = defineEmits<SchedulerGridEmits>();

const { locale } = useI18n();

const timeZone = useSchedulerTimeZone();

const dayClass = computed(() =>
	getDayClass({
		date: date.value,
		weekday: getDay(parseISO(date.value)),
		today: getToday(timeZone.value),
		calendar: props.calendar,
		holidayDays: getHolidayDays(props.holidays),
	}),
);

/** [Claude] Minutes → hours: `540–1260` → `{ start: 9, count: 12 }`; through midnight `1320–360` → `{ start: 22, count: 8 }`. */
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

const dayHours = computed(() =>
	getDayHours({
		date: date.value,
		hours: hours.value,
		timeZone: timeZone.value,
	}),
);

type SchedulerDayAgent = SchedulerAgent & {
	hourCells: ReturnType<typeof getDayHourCells>;
};

/** [Claude] Cache per agent and `dayHours`: on the next page loaded agents keep their props and do not re-render. */
const dayAgents = new WeakMap<
	SchedulerAgent,
	{
		dayHours: typeof dayHours.value;
		dayAgent: SchedulerDayAgent;
	}
>();

const agents = computed(() =>
	toAgentsWithDays(props.agents).map((agent) => {
		const cached = dayAgents.get(agent);
		if (cached?.dayHours === dayHours.value) return cached.dayAgent;
		const dayAgent = {
			...agent,
			hourCells: getDayHourCells({
				days: agent.days,
				date: date.value,
				dayHours: dayHours.value,
			}),
		};
		dayAgents.set(agent, {
			dayHours: dayHours.value,
			dayAgent,
		});
		return dayAgent;
	}),
);

/** [Claude] The popover gets only the clicked hour's shifts, not the whole day. */
const select = (click: SchedulerCellClick<(typeof agents.value)[number]>) => {
	const { resource, timestamp } = click.scope;
	emit(
		'select',
		click.event,
		getCellSelection({
			click,
			day: resource.hourCells[timestamp.hour]?.day,
		}),
	);
};

/** [Claude] The API gives planned slots of 15 minutes. */
const SLOT_MS = 15 * millisecondsInMinute;

const forecastByStart = computed(() => ({
	forecast: getAgentsByTime(props.forecast?.hours),
	planned: getAgentsByTime(props.planned?.slots),
}));

/** [Claude] 4 slots per hour; 0 for a slot the API left out. */
const getForecastCell = ({ start, end }: Interval<Date>) => ({
	forecast: forecastByStart.value.forecast[Number(start)] ?? 0,
	plannedSlots: range(Number(start), Number(end), SLOT_MS).map((slotStart) => ({
		startAt: String(slotStart),
		endAt: String(slotStart + SLOT_MS),
		agents: forecastByStart.value.planned[slotStart] ?? 0,
	})),
});

/** [Claude] By QCalendar's hour (22–29 past midnight); counted once, not per hour in the template. */
const forecastCells = computed(() =>
	Object.fromEntries(
		dayHours.value.map(({ hour, hourInterval }) => [
			hour,
			getForecastCell(hourInterval),
		]),
	),
);

/** [Claude] The biggest planned slot of the shown hours, not of the whole day (Day has no forecast bars). */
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
