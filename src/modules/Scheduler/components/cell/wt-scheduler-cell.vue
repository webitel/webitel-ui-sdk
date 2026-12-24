<template>
  <div class="wt-scheduler-cell">
    <!-- [Claude] `UNSPECIFIED` is no absence. -->
    <wt-scheduler-absence-cell
      v-if="day?.absence && day.absence !== WfmAbsenceType.AbsenceTypeUnspecified"
      :absence="day.absence"
    />
    <wt-scheduler-shift-cell
      v-else-if="day?.shifts?.length"
      :shifts="day.shifts"
    />
  </div>
</template>

<script setup lang="ts">
import type { WfmAgentSchedule } from '@webitel/api-services/gen/models';
import { WfmAbsenceType } from '@webitel/api-services/gen/models';

import WtSchedulerAbsenceCell from './absence/wt-scheduler-absence-cell.vue';
import WtSchedulerShiftCell from './shift/wt-scheduler-shift-cell.vue';

defineProps<{
	/** [Claude] The agent's day of the schedule; none — an empty cell. */
	day?: WfmAgentSchedule;
}>();
</script>

<style>
.wt-scheduler-cell {
  display: flex;
  height: 100%;
}
</style>
