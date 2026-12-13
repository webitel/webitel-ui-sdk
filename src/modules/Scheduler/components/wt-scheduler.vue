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
import type { SchedulerProps } from '../types/Scheduler';
import WtSchedulerDayView from './views/wt-scheduler-day-view.vue';
import WtSchedulerMonthView from './views/wt-scheduler-month-view.vue';
import WtSchedulerWeekView from './views/wt-scheduler-week-view.vue';
import WtSchedulerDateNavigator from './wt-scheduler-date-navigator.vue';
import WtSchedulerViewSwitcher from './wt-scheduler-view-switcher.vue';

withDefaults(defineProps<SchedulerProps>(), {
	views: () => Object.values(SchedulerView),
});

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
@import "../_variables.css";

.wt-scheduler {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.wt-scheduler__navigation {
  display: flex;
  justify-content: space-between;
}
</style>
