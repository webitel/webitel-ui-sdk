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
  padding: var(--spacing-3xs) var(--spacing-2xs);
  border-radius: var(--border-radius);
  background: var(--wt-scheduler-pause-chip-more-background-color);
  color: var(--wt-scheduler-pause-chip-time-color);
  font: var(--wt-scheduler-caption-font);
}
</style>
