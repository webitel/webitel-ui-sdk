<template>
  <div class="time-group typo-body-2">
    <media-time v-if="props.countdown" type="current" remainder />

    <template v-else>
      <media-time type="current" />
      /
      <media-time type="duration" />
    </template>

  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
	defineProps<{
		countdown?: boolean;
	}>(),
	{
		countdown: false,
	},
);
</script>

<style  scoped>
.time-group {
  display: flex;
  align-items: center;
  gap: var(--spacing-2xs);
  color: var(--wt-player-video-control-bar-color);
  white-space: nowrap;
}
</style>
