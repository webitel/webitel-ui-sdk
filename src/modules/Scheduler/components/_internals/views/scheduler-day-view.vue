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
    :locale="locale"
    no-active-date
  >
    <template #head-resources="{ scope }">
      <slot
        name="agents-header"
        v-bind="scope"
      />
    </template>

    <template #interval-label="{ scope }">
      <div class="scheduler-day-view__interval-label">
        {{ scope.label }}
      </div>
      <!-- [Claude] Under the hour, like head-day-event of Week and Month: the place of the Forecast row. -->
      <slot
        name="sub-header"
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

const MINUTES_IN_HOUR = 60;

// [Claude] Figma "Scheduler cell — Spec": a Day column (an hour) is up to 100 px.
const CELL_WIDTH = 100;

const hours = computed(() => getTimelineHours(props.timeline));
</script>

<style scoped>
.scheduler-day-view {
  height: 100%;
}
</style>
