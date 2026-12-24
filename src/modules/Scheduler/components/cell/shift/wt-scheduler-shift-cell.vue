<template>
  <!-- [Claude] Stub: the shift's hours and pauses (wt-scheduler-pause-chip) come with the schedule page. -->
  <div class="wt-scheduler-shift-cell" />
</template>

<script setup lang="ts">
import type { WfmAgentScheduleShift } from '@webitel/api-services/gen/models';

defineProps<{
	shifts: WfmAgentScheduleShift[];
}>();
</script>

<style>
.wt-scheduler-shift-cell {
  flex: 1;
  min-width: 0;
}
</style>
