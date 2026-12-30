<template>
  <div
    class="wt-scheduler-pause-rows"
    :class="`wt-scheduler-pause-rows--${view}`"
  >
    <wt-scheduler-pause-chip
      v-for="pause of shownPauses"
      :key="pause.id"
      :pause="pause"
      :size="chipSize"
    />
    <wt-scheduler-pause-more-chip
      v-if="hiddenCount"
      :count="hiddenCount"
    />
  </div>
</template>

<script setup lang="ts">
import type { WfmAgentScheduleShiftPause } from '@webitel/api-services/gen/models';
import { computed } from 'vue';

import { ComponentSize } from '../../../../../../enums';
import { SchedulerView } from '../../../../enums/SchedulerView';
import WtSchedulerPauseChip from './wt-scheduler-pause-chip.vue';
import WtSchedulerPauseMoreChip from './wt-scheduler-pause-more-chip.vue';

const props = defineProps<{
	pauses: WfmAgentScheduleShiftPause[];
	view: SchedulerView;
}>();

/** [Claude] Figma cell spec: Day — 3 rows of 1, Week — 2 rows of 2, Month — 1 row of 2 dots. */
const maxDisplayedPauses = {
	[SchedulerView.Day]: 3,
	[SchedulerView.Week]: 4,
	[SchedulerView.Month]: 2,
};

/** [Claude] When not all fit — «+N» takes the last place (Week: 5 → 3 chips + «+2»); in Month — the whole row. */
const shownPauses = computed(() => {
	const max = maxDisplayedPauses[props.view];
	if (props.pauses.length <= max) return props.pauses;
	return props.pauses.slice(
		0,
		props.view === SchedulerView.Month ? 0 : max - 1,
	);
});

const chipSize = computed(() =>
	props.view === SchedulerView.Month ? ComponentSize.SM : ComponentSize.MD,
);

const hiddenCount = computed(
	() => props.pauses.length - shownPauses.value.length,
);
</script>

<style scoped>
.wt-scheduler-pause-rows {
  display: flex;
  gap: var(--wt-scheduler-cell-pauses-gap) var(--wt-scheduler-cell-pauses-row-gap);
}

.wt-scheduler-pause-rows--day {
  flex-direction: column;
}

.wt-scheduler-pause-rows--week {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.wt-scheduler-pause-rows--week > :only-child {
  grid-column: 1 / -1;
}

.wt-scheduler-pause-rows--month > .wt-scheduler-pause-more-chip {
  flex: 1;
}
</style>
