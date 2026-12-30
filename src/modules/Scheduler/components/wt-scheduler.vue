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
      v-model:selected-ids="selectedIds"
      v-model:forecast-collapsed="forecastCollapsed"
      :agents="agents"
      :total="total"
      :next="next"
      :loading="loading"
      :schedule="schedule"
      :calendar="calendar"
      :holidays="holidays"
      :forecast="forecast"
      :planned="planned"
      :active-cell="cell"
      @select="select"
      @load-more="emit('loadMore')"
      @select-all="selectAll"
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

    <!-- [Claude] Over the grid, not instead of it: the grid stays mounted, since its first render emits `change` that loads the agents. -->
    <div
      v-if="loading && !agents.length"
      class="wt-scheduler__loader"
    >
      <wt-loader />
    </div>

    <wt-popover
      ref="schedulerPopover"
      @hide="cell = null"
    >
      <template #default="{ hide }">
        <template v-if="cell?.day">
          <wt-scheduler-absence-popover
            v-if="hasAbsence(cell.day)"
            :key="`${cell.agent.id}-${cell.date}`"
            :day="cell.day"
            :is-delete-disabled="isAbsenceDeleteDisabled"
            @save="saveAbsence"
            @delete="deleteAbsence"
            @cancel="hide()"
          />
          <template v-else-if="cell.day.shifts?.length">
            <wt-scheduler-shift-popover
              v-for="shift of cell.day.shifts"
              :key="shift.id"
              :date="cell.date"
              :shift="shift"
              @edit="editShift(shift)"
              @delete="deleteShift(shift)"
            />
          </template>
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
import {
	dateToUtcDayTimestamp,
	getUserTimeZone,
} from '@webitel/api-services/utils';
import { parseISO, subDays } from 'date-fns';
import { computed, provide, ref, useTemplateRef } from 'vue';

import '../css/_variables.css';

import WtLoader from '../../../components/wt-loader/wt-loader.vue';
import WtPopover from '../../../components/wt-popover/wt-popover.vue';
import { schedulerTimeZoneKey } from '../composables/useSchedulerTimeZone';
import { SchedulerView } from '../enums/SchedulerView';
import { hasAbsence } from '../scripts/agentsWithDays';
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
const props = withDefaults(
	defineProps<
		SchedulerViewProps & {
			/** [Claude] The views the switcher offers, in order; all of them by default. */
			views?: SchedulerView[];
			/** [Claude] The bin of the Absence popover is inactive: the user has no Delete on agent absences. */
			isAbsenceDeleteDisabled?: boolean;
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
const selectedIds = defineModel<string[]>('selectedIds', {
	default: () => [],
});

/** [Claude] The popover's actions, with its cell; the page does them. Delete by `shift.etag` / `day.absenceId`. */
const emit = defineEmits<{
	'edit-shift': [
		selection: SchedulerCellSelection,
		shift: WfmAgentScheduleShift,
	];
	'delete-shift': [
		selection: SchedulerCellSelection,
		shift: WfmAgentScheduleShift,
	];
	'save-absence': [
		selection: SchedulerCellSelection,
		change: SchedulerAbsenceChange,
	];
	'delete-absence': [
		selection: SchedulerCellSelection,
	];
	/** [Claude] Scrolled to the last agent while there is another page (`next`): the page appends it. */
	loadMore: [];
	/** [Claude] The shown days, also on the first render: the page loads the agents for them (the `date` of the search). */
	change: [
		date: WfmDateRange,
	];
}>();

/** [Claude] The zone of all the parts (`useSchedulerTimeZone`): the calendar's; no calendar — the user's. */
provide(
	schedulerTimeZoneKey,
	computed(() => props.calendar?.timeZone || getUserTimeZone()),
);

/** [Claude] The Forecast row is collapsed; kept here so it stays when the view changes. */
const forecastCollapsed = ref(false);

const schedulerPopover = useTemplateRef('schedulerPopover');

/** [Claude] The cell of the popover while it is open: the popover shows it, the cell has the Active frame. */
const cell = ref<SchedulerCellSelection | null>(null);

/**
 * [Claude] A click on a cell with shifts or an absence opens the popover; an empty cell opens nothing.
 * A repeat click on the cell of the open popover closes it (`toggle`): a click on another cell finds it already hidden by `wt-popover`.
 */
const select = (event: MouseEvent, selection: SchedulerCellSelection) => {
	if (!selection.day?.shifts?.length && !hasAbsence(selection.day)) return;
	cell.value = selection;
	schedulerPopover.value?.toggle(event);
};

/** [Claude] The header's checkbox with none selected: all the loaded agents. */
const selectAll = () => {
	selectedIds.value = props.agents
		.map(({ agent }) => agent?.id)
		.filter((id): id is string => !!id);
};

/** [Claude] The shown days → the period as the backend takes it; Day also takes the day before: its night shift goes on into hours 0–5. */
const changeDays = ({ start, end }: SchedulerGridEmits['change'][0]) => {
	const firstDay = parseISO(start);
	emit('change', {
		from: dateToUtcDayTimestamp(
			view.value === SchedulerView.Day ? subDays(firstDay, 1) : firstDay,
		),
		to: dateToUtcDayTimestamp(parseISO(end)),
	});
};

/** [Claude] Each popover action goes to the page with its cell, then the popover closes. */
const saveAbsence = (change: SchedulerAbsenceChange) => {
	if (!cell.value) return;
	emit('save-absence', cell.value, change);
	schedulerPopover.value?.hide();
};

const deleteAbsence = () => {
	if (!cell.value) return;
	emit('delete-absence', cell.value);
	schedulerPopover.value?.hide();
};

const editShift = (shift: WfmAgentScheduleShift) => {
	if (!cell.value) return;
	emit('edit-shift', cell.value, shift);
	schedulerPopover.value?.hide();
};

const deleteShift = (shift: WfmAgentScheduleShift) => {
	if (!cell.value) return;
	emit('delete-shift', cell.value, shift);
	schedulerPopover.value?.hide();
};

const viewComponents = {
	[SchedulerView.Day]: WtSchedulerDayView,
	[SchedulerView.Week]: WtSchedulerWeekView,
	[SchedulerView.Month]: WtSchedulerMonthView,
};
</script>

<style scoped>
.wt-scheduler {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.wt-scheduler__loader {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--content-wrapper-color);
}

.wt-scheduler__navigation {
  display: flex;
  justify-content: space-between;
  padding-bottom: var(--wt-scheduler-controls-padding-bottom);
  border-bottom: var(--calendar-border);
}

.wt-scheduler :deep(.q-calendar-scheduler__head--day),
.wt-scheduler :deep(.q-calendar-resource__head--interval) {
  display: block;
  overflow: visible;
  border-right: none;
}

.wt-scheduler :deep(.q-calendar-scheduler__head--resources),
.wt-scheduler :deep(.q-calendar-resource__head--resources) {
  flex-direction: column;
  align-items: stretch;
}

.wt-scheduler :deep(.q-calendar-scheduler__resource--text),
.wt-scheduler :deep(.q-calendar-resource__resource--text) {
  flex: 1;
  margin-left: 0;
}
</style>
