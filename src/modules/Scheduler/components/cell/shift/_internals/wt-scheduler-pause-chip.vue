<template>
  <div
    class="wt-scheduler-pause-chip typo-caption"
    :class="`wt-scheduler-pause-chip--${size}`"
  >
    <span class="wt-scheduler-pause-chip__dot" />
    <span
      v-if="size !== ComponentSize.SM"
      class="wt-scheduler-pause-chip__time"
    >{{ formatTimeRange(pause) }}</span>
    <span
      v-if="size === ComponentSize.LG"
      class="wt-scheduler-pause-chip__name typo-caption-bold"
    >{{ pause.cause?.name }}</span>
  </div>
</template>

<script setup lang="ts">
import type { WfmAgentScheduleShiftPause } from '@webitel/api-services/gen/models';
import { computed } from 'vue';

import { ComponentSize } from '../../../../../../enums';
import { PauseChipColor } from '../../../../enums/PauseChipColor';
import { formatTimeRange } from '../../../../scripts/period';

const props = withDefaults(
	defineProps<{
		pause: WfmAgentScheduleShiftPause;
		/** [Claude] SM — dot, MD — dot and time, LG — dot, time and name. */
		size?: ComponentSize;
	}>(),
	{
		size: ComponentSize.MD,
	},
);

const colors = Object.values(PauseChipColor);

const color = computed(
	() => colors[Number(props.pause.cause?.id ?? 0) % colors.length],
);

const colorVariable = computed(
	() => `--wt-scheduler-pause-chip-${color.value}`,
);

const background = computed(
	() => `var(${colorVariable.value}-background-color)`,
);
const dot = computed(() => `var(${colorVariable.value}-dot-color)`);
</script>

<style>
.wt-scheduler-pause-chip {
  display: flex;
  overflow: hidden;
  align-items: center;
  gap: var(--spacing-2xs);
  padding: 0 var(--spacing-2xs);
  border-radius: var(--border-radius);
  background: v-bind(background);
  color: var(--wt-scheduler-pause-chip-time-color);
}

.wt-scheduler-pause-chip--sm {
  justify-content: center;
  padding: var(--spacing-2xs);
}

.wt-scheduler-pause-chip__dot {
  flex: none;
  width: var(--spacing-2xs);
  height: var(--spacing-2xs);
  border-radius: 50%;
  background: v-bind(dot);
}

.wt-scheduler-pause-chip--sm .wt-scheduler-pause-chip__dot {
  margin: var(--spacing-3xs);
}

.wt-scheduler-pause-chip__time {
  white-space: nowrap;
}

.wt-scheduler-pause-chip__name {
  min-width: 0;
  overflow: hidden;
  color: var(--wt-scheduler-pause-chip-name-color);
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
