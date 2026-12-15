<template>
  <!-- [Claude] Day: agents × hours of the time scale (Figma "Resource timeline - Day"). -->
  <q-calendar-resource
    class="scheduler-day-view"
    :model-value="date"
    :model-resources="resources"
    resource-key="id"
    resource-label="name"
    :interval-minutes="MINUTES_IN_HOUR"
    :interval-start="hours.start"
    :interval-count="hours.count"
    :cell-width="CELL_WIDTH"
    :resource-min-height="ROW_HEIGHT"
    :interval-header-height="0"
    :locale="locale"
    no-active-date
    @change="onCalendarChange"
  >
    <template #head-resources="{ scope }">
      <slot
        name="agents-header"
        v-bind="scope"
      />
    </template>

    <template #interval-label="{ scope }">
      <div class="scheduler-day-view__interval-label typo-body-2">
        {{ scope.label }}
      </div>
      <!-- [Claude] Under the hour, like head-day-event of Week and Month: the Forecast row (Figma "Forecast row"). -->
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

    <template #resource-interval="{ scope }">
      <slot
        name="cell"
        v-bind="scope"
      />
    </template>
  </q-calendar-resource>
</template>

<script setup lang="ts">
import '@quasar/quasar-ui-qcalendar/dist/QCalendarResource.css';

import { QCalendarResource } from '@quasar/quasar-ui-qcalendar/QCalendarResource';
import { computed } from 'vue';

import { getTimelineHours } from '../../../scripts/dates';
import type {
	SchedulerDate,
	SchedulerResource,
	SchedulerTimeline,
} from '../../../types/scheduler.types';
import { ROW_HEIGHT } from '../scheduler-layout';

const props = defineProps<{
	date: SchedulerDate;
	resources: SchedulerResource[];
	timeline?: SchedulerTimeline;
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

const MINUTES_IN_HOUR = 60;

// [Claude] Figma "Scheduler cell — Spec": a Day column (an hour) is up to 100 px.
const CELL_WIDTH = 100;

const hours = computed(() => getTimelineHours(props.timeline));
</script>

<style scoped>
.scheduler-day-view {
  height: 100%;
}

/*
  [Claude] interval-header-height 0: QCalendarResource sets no height (0 gives no inline style,
  "auto" fails its number validator), the label and the
  Forecast row give it. It lays the head of an hour out in a row: the label goes above.
*/
.scheduler-day-view :deep(.q-calendar-resource__head--interval) {
  flex-direction: column;
  align-items: stretch;
}

.scheduler-day-view__interval-label {
  padding-block: var(--spacing-3xs);
}
</style>
