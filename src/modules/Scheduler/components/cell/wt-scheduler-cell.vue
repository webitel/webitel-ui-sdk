<template>
  <div
    class="wt-scheduler-cell"
    :class="`wt-scheduler-cell--${view}`"
  >
    <wt-scheduler-absence-cell
      v-if="absence"
      :absence="absence"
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
import { computed } from 'vue';

import type { SchedulerView } from '../../enums/SchedulerView';
import { hasAbsence } from '../../scripts/agentsWithDays';
import WtSchedulerAbsenceCell from './absence/wt-scheduler-absence-cell.vue';
import WtSchedulerShiftCell from './shift/wt-scheduler-shift-cell.vue';

const props = defineProps<{
	view: SchedulerView;
	/** [Claude] The agent's day of the schedule; none — an empty cell. */
	day?: WfmAgentSchedule;
	/** [Claude] Day: the pauses of the hour (`getDayHourCells`); none — the pauses of the shift. */
	pauses?: WfmAgentScheduleShiftPause[];
	/** [Claude] Its popover is open: the Active frame. */
	isActive?: boolean;
}>();

/** [Claude] The absence of the day (`hasAbsence`); none — no absence. */
const absence = computed(() =>
	hasAbsence(props.day) ? props.day.absence : undefined,
);
</script>

<style scoped>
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
