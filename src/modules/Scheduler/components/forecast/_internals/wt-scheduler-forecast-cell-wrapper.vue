<template>
  <!--
    [Claude] Figma «Forecast Bar Cell» without its content: the frame, the row height and the room over the bars for their numbers.
    Each view fills it: `#top` — what goes over the bars (Day: the hour's forecast), default — the bars with `v-tooltip`.
  -->
  <div
    :class="{ 'wt-scheduler-forecast-cell-wrapper--collapsed': collapsed }"
    class="wt-scheduler-forecast-cell-wrapper"
  >
    <slot name="top" />
    <div class="wt-scheduler-forecast-cell-wrapper__bars">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
	collapsed?: boolean;
}>();
</script>

<style scoped>
.wt-scheduler-forecast-cell-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--wt-scheduler-forecast-cell-gap);
  height: var(--wt-scheduler-forecast-row-height);
  padding: var(--wt-scheduler-forecast-cell-padding);
  border-top: var(--calendar-border);
  border-right: var(--calendar-border);
}

.wt-scheduler-forecast-cell-wrapper--collapsed {
  height: var(--wt-scheduler-forecast-row-collapsed-height);
}

.wt-scheduler-forecast-cell-wrapper__bars {
  display: flex;
  flex: 1;
  align-items: flex-end;
  gap: var(--wt-scheduler-forecast-cell-bars-gap);
  min-height: 0;
  padding-top: var(--wt-scheduler-forecast-item-value-height);
}

.wt-scheduler-forecast-cell-wrapper--collapsed .wt-scheduler-forecast-cell-wrapper__bars {
  padding-top: 0;
}
</style>
