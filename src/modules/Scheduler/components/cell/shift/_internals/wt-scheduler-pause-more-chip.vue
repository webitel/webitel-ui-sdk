<template>
  <!-- [Claude] Figma PauseChip, Type=More. -->
  <div class="wt-scheduler-pause-more-chip">
    +{{ count }}
  </div>
</template>

<script setup lang="ts">
defineProps<{
	count: number;
}>();
</script>

<style scoped>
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
