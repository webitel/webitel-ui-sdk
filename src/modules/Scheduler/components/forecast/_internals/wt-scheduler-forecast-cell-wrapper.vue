<template>
  <div class="wt-scheduler-forecast-cell-wrapper">
    <slot name="top" />
    <div class="wt-scheduler-forecast-cell-wrapper__bars">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * [Claude] Figma «Forecast Bar Cell» without its content: the frame, the row height and the room over the bars for their numbers.
 * Each view fills it: `#top` — what goes over the bars (Day: the hour's forecast), default — the bars, each group in a `wt-tooltip`.
 */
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

.wt-scheduler-forecast-cell-wrapper__bars {
  display: flex;
  flex: 1;
  gap: var(--wt-scheduler-forecast-cell-bars-gap);
  min-height: 0;
  padding-top: var(--wt-scheduler-forecast-item-value-height);
}
</style>

<style>
.wt-scheduler-forecast-cell-wrapper__bars > .wt-tooltip,
.wt-scheduler-forecast-cell-wrapper__bars > .wt-tooltip > .wt-tooltip__activator {
  display: flex;
  flex: 1;
  align-items: flex-end;
  gap: var(--wt-scheduler-forecast-cell-bars-gap);
  height: 100%;
}
</style>
