<template>
  <!-- [Claude] Month: agents × every day of the month (Figma "Resource timeline - Month"). -->
  <q-calendar-scheduler
    class="scheduler-month-view"
    view="month"
    :model-value="date"
    :model-resources="resources"
    resource-key="id"
    resource-label="name"
    :weekdays="WEEKDAYS"
    :cell-width="CELL_WIDTH"
    :resource-min-height="ROW_HEIGHT"
    :disabled-before="range?.from"
    :disabled-after="range?.to"
    :locale="locale"
    no-active-date
    short-weekday-label
    @change="onCalendarChange"
  >
    <template #head-resources="{ scope }">
      <slot
        name="agents-header"
        v-bind="scope"
      />
    </template>

    <template
      v-if="$slots['forecast-row']"
      #head-day-event="{ scope }"
    >
      <slot
        name="forecast-row"
        v-bind="scope"
      />
    </template>

    <template #resource-label="{ scope }">
      <slot
        name="agent"
        v-bind="scope"
      >
        {{ scope.resource.name }}
      </slot>
    </template>

    <template #day="{ scope }">
      <slot
        name="cell"
        v-bind="scope"
      />
    </template>
  </q-calendar-scheduler>
</template>

<script setup lang="ts">
import '@quasar/quasar-ui-qcalendar/dist/QCalendarScheduler.css';

import { QCalendarScheduler } from '@quasar/quasar-ui-qcalendar/QCalendarScheduler';

import type {
	SchedulerDate,
	SchedulerRange,
	SchedulerResource,
} from '../../../types/scheduler.types';
import { ROW_HEIGHT, WEEKDAYS } from '../scheduler-layout';

defineProps<{
	date: SchedulerDate;
	resources: SchedulerResource[];
	range?: SchedulerRange;
	locale?: string;
}>();

const emit = defineEmits<{
	/** [Claude] The days QCalendar shows, `YYYY-MM-DD`: on mount and on every change of them. */
	change: [
		days: SchedulerDate[],
	];
}>();

const onCalendarChange = ({
	days,
}: {
	days: {
		date: SchedulerDate;
	}[];
}) =>
	emit(
		'change',
		days.map(({ date }) => date),
	);

// [Claude] Figma "Scheduler cell — Spec": a Month column is 50 px.
const CELL_WIDTH = 50;
</script>

<style scoped>
.scheduler-month-view {
  height: 100%;
}
</style>
