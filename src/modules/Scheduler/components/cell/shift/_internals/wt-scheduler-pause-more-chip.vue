<template>
  <!-- [Claude] Figma PauseChip, Type=More: the pauses that have no chip in the cell. -->
  <div class="wt-scheduler-pause-more-chip">
    +{{ pauses.length }}
  </div>
</template>

<script setup lang="ts">
import type { WfmAgentScheduleShiftPause } from '@webitel/api-services/gen/models';

defineProps<{
	/** [Claude] The hidden pauses themselves, not their count: a click will show them. */
	pauses: WfmAgentScheduleShiftPause[];
}>();
</script>

<style>
.wt-scheduler-pause-more-chip {
  display: flex;
  justify-content: center;
  padding: var(--wt-scheduler-pause-chip-padding-y) var(--wt-scheduler-pause-chip-padding-x);
  border-radius: var(--wt-scheduler-pause-chip-border-radius);
  background: var(--wt-scheduler-pause-chip-more-background-color);
  color: var(--wt-scheduler-pause-chip-time-color);
  font: var(--wt-scheduler-caption-font);
}
</style>
