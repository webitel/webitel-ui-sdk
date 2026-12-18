<template>
  <div
    class="wt-scheduler-cell"
    :class="`wt-scheduler-cell--${view}`"
  >
    <!-- [Claude] `UNSPECIFIED` is no absence. -->
    <wt-scheduler-absence-cell
      v-if="day?.absence && day.absence !== WfmAbsenceType.AbsenceTypeUnspecified"
      :absence="day.absence"
    />
    <wt-scheduler-shift-cell
      v-else-if="day?.shifts?.length"
      :shifts="day.shifts"
      :pauses="pauses"
      :view="view"
    />
  </div>
</template>

<script setup lang="ts">
import type {
	WfmAgentSchedule,
	WfmAgentScheduleShiftPause,
} from '@webitel/api-services/gen/models';
import { WfmAbsenceType } from '@webitel/api-services/gen/models';

import type { SchedulerView } from '../../enums/SchedulerView';
import WtSchedulerAbsenceCell from './absence/wt-scheduler-absence-cell.vue';
import WtSchedulerShiftCell from './shift/wt-scheduler-shift-cell.vue';

defineProps<{
	/** [Claude] The agent's day of the schedule; none — an empty cell. */
	day?: WfmAgentSchedule;
	/** [Claude] Day: the pauses of the hour (`getHourDay`); none — the pauses of the shift. */
	pauses?: WfmAgentScheduleShiftPause[];
	view: SchedulerView;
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
</style>
