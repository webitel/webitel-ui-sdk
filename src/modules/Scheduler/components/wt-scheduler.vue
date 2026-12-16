<template>
  <div class="wt-scheduler">
    <div class="wt-scheduler__navigation">
      <wt-scheduler-date-navigator
        v-model="date"
        :view="view"
        :schedule="schedule"
      />
      <wt-scheduler-view-switcher
        v-model="view"
        :views="views"
      />
    </div>

    <component
      :is="viewComponents[view]"
      v-model:date="date"
      :agents="agents"
      :schedule="schedule"
    >
      <template
        v-for="(_, name) in $slots"
        #[name]="scope"
      >
        <slot
          :name="name"
          v-bind="scope"
        />
      </template>
    </component>
  </div>
</template>

<script setup lang="ts">
import { SchedulerView } from '../enums/SchedulerView';
import type { SchedulerViewProps } from '../types/Scheduler';
import WtSchedulerDateNavigator from './navigation/wt-scheduler-date-navigator.vue';
import WtSchedulerViewSwitcher from './navigation/wt-scheduler-view-switcher.vue';
import WtSchedulerDayView from './views/day/wt-scheduler-day-view.vue';
import WtSchedulerMonthView from './views/month/wt-scheduler-month-view.vue';
import WtSchedulerWeekView from './views/week/wt-scheduler-week-view.vue';

// [Claude] `view` and `date` are models, not props.
withDefaults(
	defineProps<
		SchedulerViewProps & {
			/** [Claude] The views the switcher offers, in order; all of them by default. */
			views?: SchedulerView[];
		}
	>(),
	{
		views: () => Object.values(SchedulerView),
	},
);

const view = defineModel<SchedulerView>('view', {
	default: SchedulerView.Week,
});

/** [Claude] Any day of the shown period, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

const viewComponents = {
	[SchedulerView.Day]: WtSchedulerDayView,
	[SchedulerView.Week]: WtSchedulerWeekView,
	[SchedulerView.Month]: WtSchedulerMonthView,
};
</script>

<style>
@import "../css/_variables.css";

.wt-scheduler {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.wt-scheduler__navigation {
  display: flex;
  justify-content: space-between;
  padding-bottom: var(--spacing-2xs);
  border-bottom: var(--calendar-border);
}

/* [Claude] QCalendar's header cell: the header draws its own lines, and the month label spans the next columns. */
.wt-scheduler .q-calendar-scheduler__head--day,
.wt-scheduler .q-calendar-resource__head--interval {
  display: block;
  overflow: visible;
  border-right: none;
}

/* [Claude] QCalendar's wrapper of the agent row is as wide as its content and indented, so the delete icon would jump with the name. */
.wt-scheduler .q-calendar-scheduler__resource--text,
.wt-scheduler .q-calendar-resource__resource--text {
  flex: 1;
  margin-left: 0;
}
</style>
