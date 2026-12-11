<template>
  <!--
    [Claude] The Scheduler of WFM (Figma "🧩 Scheduler"): agents in rows, days or hours in columns.
    The skeleton the small parts plug into: controls, agents column, cells and the Forecast row
    come by slots now and by their own components later.
  -->
  <section class="wt-scheduler">
    <div
      v-if="$slots.controls"
      class="wt-scheduler__controls"
    >
      <slot name="controls" />
    </div>

    <div class="wt-scheduler__calendar">
      <component
        :is="viewComponent"
        v-bind="viewProps"
      >
        <template
          v-for="name in viewSlotNames"
          :key="name"
          #[name]="scope"
        >
          <slot
            :name="name"
            v-bind="scope ?? {}"
          />
        </template>
      </component>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue';

import type {
	SchedulerDate,
	SchedulerRange,
	SchedulerResource,
	SchedulerTimeline,
	SchedulerView,
} from '../types/scheduler.types';
import SchedulerDayView from './_internals/views/scheduler-day-view.vue';
import SchedulerMonthView from './_internals/views/scheduler-month-view.vue';
import SchedulerWeekView from './_internals/views/scheduler-week-view.vue';

const props = withDefaults(
	defineProps<{
		view?: SchedulerView;
		/** [Claude] A day inside the period to show, `YYYY-MM-DD`. */
		date: SchedulerDate;
		resources?: SchedulerResource[];
		/** [Claude] The schedule period: days outside it are disabled. */
		range?: SchedulerRange;
		/** [Claude] The time scale of the Day view, minutes from midnight. */
		timeline?: SchedulerTimeline;
		locale?: string;
	}>(),
	{
		view: 'week',
		resources: () => [],
	},
);

defineSlots<{
	/** [Claude] Above the calendar: date navigation and the view switch (Scheduler controls). */
	controls?: () => unknown;
	/** [Claude] The top left corner, above the agents column. */
	'agents-header'?: (scope: Record<string, unknown>) => unknown;
	/** [Claude] A row label of the agents column; the agent's name by default. */
	agent?: (scope: Record<string, unknown>) => unknown;
	/** [Claude] The sticky row under the days (Week, Month) or hours (Day): the place of Forecast. */
	'sub-header'?: (scope: Record<string, unknown>) => unknown;
	/** [Claude] One cell: an agent on a day (Week, Month) or in an hour (Day). */
	cell?: (scope: Record<string, unknown>) => unknown;
}>();

const slots = useSlots();

const VIEW_COMPONENTS = {
	day: SchedulerDayView,
	week: SchedulerWeekView,
	month: SchedulerMonthView,
};

const viewComponent = computed(() => VIEW_COMPONENTS[props.view]);

const viewProps = computed(() => {
	const common = {
		date: props.date,
		resources: props.resources,
		locale: props.locale,
	};
	return props.view === 'day'
		? {
				...common,
				timeline: props.timeline,
			}
		: {
				...common,
				range: props.range,
			};
});

type ViewSlotName = 'agents-header' | 'agent' | 'sub-header' | 'cell';

const VIEW_SLOT_NAMES: ViewSlotName[] = [
	'agents-header',
	'agent',
	'sub-header',
	'cell',
];

// [Claude] The slots the views take, only the ones given: a view keeps its default for the rest.
// [Claude] controls stays here.
const viewSlotNames = computed(() =>
	VIEW_SLOT_NAMES.filter((name) => slots[name]),
);
</script>

<style scoped>
.wt-scheduler {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.wt-scheduler__calendar {
  flex: 1 1 auto;
  min-height: 0;
}
</style>
