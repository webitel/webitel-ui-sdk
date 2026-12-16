<template>
  <div
    v-if="count"
    class="wt-scheduler-pause-chip wt-scheduler-pause-chip--more typo-caption-bold"
  >
    +{{ count }}
  </div>
  <div
    v-else
    class="wt-scheduler-pause-chip typo-caption"
    :class="`wt-scheduler-pause-chip--${size}`"
  >
    <span class="wt-scheduler-pause-chip__dot" />
    <span
      v-if="size !== ComponentSize.SM"
      class="wt-scheduler-pause-chip__time"
    >{{ time }}</span>
    <span
      v-if="size === ComponentSize.LG"
      class="wt-scheduler-pause-chip__name typo-caption-bold"
    >{{ pause?.cause?.name }}</span>
  </div>
</template>

<script setup lang="ts">
import type { WfmAgentScheduleShiftPause } from '@webitel/api-services/gen/models';
import { computed } from 'vue';

import { ComponentSize, FormatDateMode } from '../../../../../../enums';
import { formatDate } from '../../../../../../utils';
import { PauseChipColor } from '../../../../enums/PauseChipColor';

const props = withDefaults(
	defineProps<{
		pause?: WfmAgentScheduleShiftPause;
		/** [Claude] Hidden pauses; when set, the chip is «+N» instead of a pause. */
		count?: number;
		/** [Claude] SM — dot, MD — dot and time, LG — dot, time and name. */
		size?: ComponentSize;
	}>(),
	{
		size: ComponentSize.MD,
	},
);

const colors = Object.values(PauseChipColor);

const color = computed(
	() => colors[Number(props.pause?.cause?.id ?? 0) % colors.length],
);

const colorVariable = computed(
	() => `--wt-scheduler-pause-chip-${color.value}`,
);

const background = computed(
	() => `var(${colorVariable.value}-background-color)`,
);
const dot = computed(() => `var(${colorVariable.value}-dot-color)`);

const time = computed(
	() =>
		`${formatDate(props.pause?.startAt, FormatDateMode.TIME)}–${formatDate(props.pause?.endAt, FormatDateMode.TIME)}`,
);
</script>

<style>
.wt-scheduler-pause-chip {
  display: flex;
  align-items: center;
  gap: var(--spacing-2xs);
  padding: var(--spacing-3xs) var(--spacing-2xs);
  border-radius: var(--border-radius);
  background: v-bind(background);
  color: var(--wt-scheduler-pause-chip-time-color);
}

.wt-scheduler-pause-chip--sm {
  padding: var(--spacing-2xs);
}

.wt-scheduler-pause-chip--more {
  justify-content: center;
  background: var(--wt-scheduler-pause-chip-more-background-color);
}

.wt-scheduler-pause-chip__dot {
  flex: none;
  width: var(--spacing-2xs);
  height: var(--spacing-2xs);
  border-radius: 50%;
  background: v-bind(dot);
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
