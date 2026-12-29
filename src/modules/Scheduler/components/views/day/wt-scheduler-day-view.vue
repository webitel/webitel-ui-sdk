<template>
  <!-- [Claude] QCalendarResource, not the scheduler: the day is split into the hours of the schedule. -->
  <q-calendar-resource
    :model-value="date"
    :model-resources="agents"
    :locale="locale"
    :interval-minutes="minutesInHour"
    :interval-start="hours.start"
    :interval-count="hours.count"
    :interval-header-height="HEADER_HEIGHT"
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
    </template>

    <template #interval-label="{ scope: { timestamp, index, label: hour } }">
      <wt-scheduler-day-header
        :date="timestamp.date"
        :month-days="index === 0 ? hours.count : 0"
        :hour="hour"
      />
    </template>

    <template #resource-label="{ scope: { resource: agent, resourceIndex } }">
      <wt-scheduler-agent
        v-model:selected-ids="selectedIds"
        :agent="agent"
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
import { minutesInDay, minutesInHour } from 'date-fns/constants';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { SchedulerView } from '../../../enums/SchedulerView';
import { toAgentsWithDays } from '../../../scripts/agentsWithDays';
import { getCellSelection, isActiveCell } from '../../../scripts/cell';
import { getDayHourCells } from '../../../scripts/hourCells';
import { getDayClass, getToday } from '../../../scripts/period';
import type {
	SchedulerCellClick,
	SchedulerGridEmits,
	SchedulerGridProps,
} from '../../../types/Scheduler';
import WtSchedulerCell from '../../cell/wt-scheduler-cell.vue';
import WtSchedulerAgent from '../../wt-scheduler-agent.vue';
import WtSchedulerAgentsHeader from '../../wt-scheduler-agents-header.vue';
import WtSchedulerDayHeader from './wt-scheduler-day-header.vue';

const props = defineProps<SchedulerGridProps>();

/** [Claude] The shown day, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

const selectedIds = defineModel<string[]>('selectedIds', {
	default: () => [],
});

const emit = defineEmits<SchedulerGridEmits>();

const { locale } = useI18n();

/** [Claude] The shown day: a weekend is red, today is blue. */
const dayClass = computed(() =>
	getDayClass({
		date: date.value,
		today: getToday(),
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

/** [Claude] The agents with their hour cells of the shown day: counted here once, not in the template per cell. */
const agents = computed(() =>
	toAgentsWithDays(props.agents).map((agent) => ({
		...agent,
		hourCells: getDayHourCells(agent.days, date.value, hours.value),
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

/** [Claude] Header height from the design. QCalendarResource fixes it (20px by default); the week and month scheduler grows with its content. */
const HEADER_HEIGHT = 51;
</script>

<style scoped>
.wt-scheduler-day-view {
  flex: 1;
  min-height: 0;
}
</style>
