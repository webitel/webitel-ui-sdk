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
    :class="[
      `wt-scheduler-pause-chip--${size}`,
      `wt-scheduler-pause-chip--${color}`,
    ]"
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

const time = computed(
	() =>
		`${formatDate(props.pause?.startAt, FormatDateMode.TIME)}–${formatDate(props.pause?.endAt, FormatDateMode.TIME)}`,
);
</script>

<style>
.wt-scheduler-pause-chip {
  display: flex;
  align-items: center;
  gap: var(--wt-scheduler-pause-chip-gap);
  padding: var(--wt-scheduler-pause-chip-padding-y) var(--wt-scheduler-pause-chip-padding-x);
  border-radius: var(--wt-scheduler-pause-chip-border-radius);
  background: var(--wt-scheduler-pause-chip-background-color);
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
  width: var(--wt-scheduler-pause-chip-dot-size);
  height: var(--wt-scheduler-pause-chip-dot-size);
  border-radius: 50%;
  background: var(--wt-scheduler-pause-chip-dot-color);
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

.wt-scheduler-pause-chip--amber {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-amber-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-amber-dot-color);
}

.wt-scheduler-pause-chip--blue {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-blue-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-blue-dot-color);
}

.wt-scheduler-pause-chip--teal {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-teal-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-teal-dot-color);
}

.wt-scheduler-pause-chip--purple {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-purple-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-purple-dot-color);
}

.wt-scheduler-pause-chip--light-blue {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-light-blue-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-light-blue-dot-color);
}

.wt-scheduler-pause-chip--green {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-green-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-green-dot-color);
}

.wt-scheduler-pause-chip--orange {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-orange-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-orange-dot-color);
}

.wt-scheduler-pause-chip--red {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-red-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-red-dot-color);
}

.wt-scheduler-pause-chip--pink {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-pink-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-pink-dot-color);
}

.wt-scheduler-pause-chip--indigo {
  --wt-scheduler-pause-chip-background-color: var(--wt-scheduler-pause-chip-indigo-background-color);
  --wt-scheduler-pause-chip-dot-color: var(--wt-scheduler-pause-chip-indigo-dot-color);
}
</style>
