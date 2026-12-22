<template>
  <div
    :class="{ 'wt-scheduler--forecast-collapsed': forecastCollapsed }"
    class="wt-scheduler"
  >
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
      v-model:selected="selected"
      v-model:forecast-collapsed="forecastCollapsed"
      :agents="agents"
      :total="total"
      :next="next"
      :schedule="schedule"
      :calendar="calendar"
      :holidays="holidays"
      :forecast="forecast"
      :planned="planned"
      :active-cell="cell"
      @select="select"
      @next="emit('next')"
      @select-all="selected = agents.map(({ agent }) => agent?.id as string)"
      @change="changeDays"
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

    <wt-popover
      ref="schedulerPopover"
      @hide="cell = null"
    >
      <template #default="{ hide }">
        <template v-if="cell?.day">
          <template v-if="cell.day.shifts?.length">
            <wt-scheduler-shift-popover
              v-for="shift of cell.day.shifts"
              :key="shift.id"
              :date="cell.date"
              :shift="shift"
              @edit="emit('edit', cell, shift); hide()"
              @delete="emit('delete', cell, shift); hide()"
            />
          </template>
          <wt-scheduler-absence-popover
            v-else-if="hasAbsence(cell.day)"
            :day="cell.day"
            @save="emit('save', cell, $event); hide()"
            @delete="emit('delete', cell); hide()"
            @cancel="hide()"
          />
        </template>
      </template>
    </wt-popover>
  </div>
</template>

<script setup lang="ts">
import type {
	WfmAgentScheduleShift,
	WfmDateRange,
} from '@webitel/api-services/gen/models';
import { ref, useTemplateRef } from 'vue';

import WtPopover from '../../../components/wt-popover/wt-popover.vue';
import { SchedulerView } from '../enums/SchedulerView';
import { hasAbsence } from '../scripts/agentDays';
import type {
	SchedulerAbsenceChange,
	SchedulerCellSelection,
	SchedulerGridEmits,
	SchedulerViewProps,
} from '../types/Scheduler';
import WtSchedulerAbsencePopover from './cell/absence/wt-scheduler-absence-popover.vue';
import WtSchedulerShiftPopover from './cell/shift/wt-scheduler-shift-popover.vue';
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

/** [Claude] The ids of the agents checked in the agents column, for the page's bulk actions; the page clears it after one. */
const selected = defineModel<string[]>('selected', {
	default: () => [],
});

/**
 * [Claude] The popover's actions, with its cell; the page does them. `edit` — open the shift modal; `save` — save the absence;
 * `delete` — the shift if it comes (`etag`), else the absence (`day.absenceId`).
 */
const emit = defineEmits<{
	edit: [
		selection: SchedulerCellSelection,
		shift: WfmAgentScheduleShift,
	];
	save: [
		selection: SchedulerCellSelection,
		change: SchedulerAbsenceChange,
	];
	delete: [
		selection: SchedulerCellSelection,
		shift?: WfmAgentScheduleShift,
	];
	/** [Claude] Scrolled to the last agent while there is another page (`next`): the page appends it. */
	next: [];
	/** [Claude] The shown days, also on the first render: the page loads the agents for them (the `date` of the search). */
	change: [
		date: WfmDateRange,
	];
}>();

/** [Claude] The Forecast row is collapsed; kept here so it stays when the view changes. */
const forecastCollapsed = ref(false);

const schedulerPopover = useTemplateRef('schedulerPopover');

/** [Claude] The cell of the popover while it is open: the popover shows it, the cell has the Active frame. */
const cell = ref<SchedulerCellSelection | null>(null);

/** [Claude] A click on a cell with shifts or an absence opens the popover; an empty cell opens nothing. */
const select = (event: MouseEvent, selection: SchedulerCellSelection) => {
	if (!selection.day?.shifts?.length && !hasAbsence(selection.day)) return;
	cell.value = selection;
	schedulerPopover.value?.show(event);
};

/** [Claude] The shown days → the period as the backend takes it: a `YYYY-MM-DD` day is read as its 00:00 UTC, in epoch ms. */
const changeDays = ({ start, end }: SchedulerGridEmits['change'][0]) =>
	emit('change', {
		from: String(Date.parse(start)),
		to: String(Date.parse(end)),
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

.wt-scheduler--forecast-collapsed {
  --wt-scheduler-forecast-row-height: var(--wt-scheduler-forecast-row-collapsed-height);
  --wt-scheduler-forecast-item-value-height: 0;
}

.wt-scheduler__navigation {
  display: flex;
  justify-content: space-between;
  padding-bottom: var(--wt-scheduler-controls-padding-bottom);
  border-bottom: var(--calendar-border);
}

.wt-scheduler .q-calendar-scheduler__head--day,
.wt-scheduler .q-calendar-resource__head--interval {
  display: block;
  overflow: visible;
  border-right: none;
}

.wt-scheduler .q-calendar-scheduler__head--resources,
.wt-scheduler .q-calendar-resource__head--resources {
  flex-direction: column;
  align-items: stretch;
}

.wt-scheduler .q-calendar-scheduler__resource--text,
.wt-scheduler .q-calendar-resource__resource--text {
  flex: 1;
  margin-left: 0;
}
</style>
