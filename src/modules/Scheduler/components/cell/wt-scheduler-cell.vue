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

import { useSchedulerGridState } from '../../composables/useSchedulerGridState';
import type { SchedulerView } from '../../enums/SchedulerView';
import { hasAbsence } from '../../scripts/agentsWithDays';
import { isActiveCell } from '../../scripts/cell';
import WtSchedulerAbsenceCell from './absence/wt-scheduler-absence-cell.vue';
import WtSchedulerShiftCell from './shift/wt-scheduler-shift-cell.vue';

const props = defineProps<{
	view: SchedulerView;
	agentId?: string;
	/** [Claude] `YYYY-MM-DD`. */
	date: string;
	/** [Claude] 0 in Week and Month. */
	hour: number;
	day?: WfmAgentSchedule;
	/** [Claude] Day: the pauses of the hour; none — the pauses of the shift. */
	pauses?: WfmAgentScheduleShiftPause[];
}>();

const { activeCell } = useSchedulerGridState();

/** [Claude] Read here, so opening the popover re-renders this cell, not the grid. */
const isActive = computed(() =>
	isActiveCell({
		activeCell: activeCell.value,
		agentId: props.agentId,
		timestamp: {
			date: props.date,
			hour: props.hour,
		},
	}),
);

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
</style>
