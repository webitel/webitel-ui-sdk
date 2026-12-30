<template>
  <div
    class="wt-scheduler-shift-cell"
    :class="[
      `wt-scheduler-shift-cell--${view}`,
      { 'wt-scheduler-shift-cell--active': isActive },
    ]"
  >
    <div
      v-for="(shift, index) of shownShifts"
      :key="shift.id"
      class="wt-scheduler-shift-cell__wrapper"
    >
      <span
        v-if="!isDayView"
        class="wt-scheduler-shift-cell__time"
      >{{ shiftTimes[index] }}</span>
      <wt-scheduler-pause-rows
        v-if="shownShifts.length === 1 && cellPauses.length"
        :pauses="cellPauses"
        :view="view"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
	WfmAgentScheduleShift,
	WfmAgentScheduleShiftPause,
} from '@webitel/api-services/gen/models';
import { computed } from 'vue';

import { useSchedulerTimeZone } from '../../../composables/useSchedulerTimeZone';
import { SchedulerView } from '../../../enums/SchedulerView';
import { formatTimeRange } from '../../../scripts/period';
import WtSchedulerPauseRows from './_internals/wt-scheduler-pause-rows.vue';

const props = defineProps<{
	shifts: WfmAgentScheduleShift[];
	view: SchedulerView;
	/** [Claude] Day: the pauses of the hour; none — the pauses of the shift. */
	pauses?: WfmAgentScheduleShiftPause[];
	isActive?: boolean;
}>();

const timeZone = useSchedulerTimeZone();

const isDayView = computed(() => props.view === SchedulerView.Day);

/** [Claude] Day: one green cell even with 2 shifts; Week, Month: every shift (2 — Split). */
const shownShifts = computed(() =>
	isDayView.value ? props.shifts.slice(0, 1) : props.shifts,
);

/** [Claude] Day shows no time. */
const shiftTimes = computed(() =>
	isDayView.value
		? []
		: shownShifts.value.map((shift) =>
				formatTimeRange({
					...shift,
					timeZone: timeZone.value,
				}),
			),
);

/** [Claude] Split shows none. */
const cellPauses = computed(
	() => props.pauses ?? props.shifts[0]?.pauses ?? [],
);
</script>

<style scoped>
.wt-scheduler-shift-cell {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  background: var(--wt-scheduler-cell-working-background-color);
  cursor: pointer;
}

.wt-scheduler-shift-cell:hover {
  box-shadow: var(--wt-scheduler-cell-hover-shadow) var(--wt-scheduler-cell-working-border-color);
}

.wt-scheduler-shift-cell--active,
.wt-scheduler-shift-cell--active:hover {
  box-shadow: var(--wt-scheduler-cell-active-shadow) var(--wt-scheduler-cell-working-border-color);
}

.wt-scheduler-shift-cell__wrapper {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--wt-scheduler-cell-gap);
  min-width: 0;
  min-height: var(--wt-scheduler-cell-height);
  padding: var(--wt-scheduler-cell-padding-y) var(--wt-scheduler-cell-padding-x);
}

.wt-scheduler-shift-cell__wrapper + .wt-scheduler-shift-cell__wrapper {
  border-top: var(--calendar-border);
}

.wt-scheduler-shift-cell__time {
  padding-block: var(--wt-scheduler-cell-label-padding-y);
  color: var(--wt-scheduler-cell-working-text-color);
  font: var(--wt-scheduler-caption-font);
}
</style>
