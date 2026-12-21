<template>
  <div
    class="wt-scheduler-cell"
    :class="`wt-scheduler-cell--${view}`"
  >
    <wt-scheduler-absence-cell
      v-if="hasAbsence(day)"
      :absence="day.absence"
      :is-active="isActive"
    />
    <wt-scheduler-shift-cell
      v-else-if="day?.shifts?.length"
      :shifts="day.shifts"
      :pauses="pauses"
      :view="view"
      :is-active="isActive"
    />
  </div>
</template>

<script setup lang="ts">
import type {
	WfmAgentSchedule,
	WfmAgentScheduleShiftPause,
} from '@webitel/api-services/gen/models';

import type { SchedulerView } from '../../enums/SchedulerView';
import { hasAbsence } from '../../scripts/agentDays';
import WtSchedulerAbsenceCell from './absence/wt-scheduler-absence-cell.vue';
import WtSchedulerShiftCell from './shift/wt-scheduler-shift-cell.vue';

defineProps<{
	/** [Claude] The agent's day of the schedule; none — an empty cell. */
	day?: WfmAgentSchedule;
	/** [Claude] Day: the pauses of the hour (`getHourDay`); none — the pauses of the shift. */
	pauses?: WfmAgentScheduleShiftPause[];
	view: SchedulerView;
	/** [Claude] Its popover is open: the Active frame. */
	isActive?: boolean;
}>();
</script>

<style>
.wt-scheduler-cell {
  display: flex;
  height: 100%;
  min-height: var(--wt-scheduler-cell-height);
}

.wt-scheduler-cell--day {
  flex: 1;
}

.wt-scheduler-weekend .wt-scheduler-cell {
  background: var(--wt-scheduler-weekend-background-color);
}
</style>
