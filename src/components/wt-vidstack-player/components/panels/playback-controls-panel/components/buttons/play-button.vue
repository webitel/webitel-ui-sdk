<template>
  <media-play-button class="play-button">
    <wt-button
      :size="size"
      variant="outlined"
      color="secondary"
      icon="play"
      rounded
      contains-icon
      class="play-button__play-icon"
    />

    <wt-button
      :size="size"
      variant="outlined"
      color="secondary"
      icon="pause"
      rounded
      contains-icon
      class="play-button__pause-icon"
    />
  </media-play-button>
</template>

<script setup lang="ts">
import WtButton from '../../../../../../wt-button/wt-button.vue';
import { useVidstackPlayerSize } from '../../../../../composables/useVidstackPlayerSize';

const { size } = useVidstackPlayerSize();
</script>

<style scoped>.play-button {
cursor: pointer;
}

.play-button[data-paused] .play-button__pause-icon,
.play-button:not([data-paused]) .play-button__play-icon {
display: none;
}</style>
