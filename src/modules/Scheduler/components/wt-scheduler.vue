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
      :total="total"
      :next="next"
      :schedule="schedule"
      :calendar="calendar"
      :holidays="holidays"
      :forecast="forecast"
      :planned="planned"
      @select="select"
      @load-more="emit('loadMore')"
      @select-all="selectAll"
      @change="changeDays"
    />

    <!-- [Claude] Over the grid, not instead of it: the grid's first render emits `change`, which loads the agents. -->
    <div
      v-if="loading && !agents.length"
      class="wt-scheduler__loader"
    >
      <wt-loader />
    </div>
    <!-- [Claude] Overlay at the bottom, so no row grows under it. -->
    <div
      v-else-if="loading"
      class="wt-scheduler__overlay-loader"
    >
      <wt-loader size="sm" />
    </div>

    <wt-popover
      ref="schedulerPopover"
      @hide="cell = null"
    >
      <template #default="{ hide }">
        <template v-if="cell?.day">
          <wt-scheduler-absence-popover
            v-if="absenceDay"
            :key="`${cell.agent.id}-${cell.date}`"
            :day="absenceDay"
            :can-delete="canDeleteAbsence"
            @save="saveAbsence(cell, $event)"
            @delete="deleteAbsence(cell)"
            @cancel="hide()"
          />
          <template v-else-if="cell.day.shifts?.length">
            <wt-scheduler-shift-popover
              v-for="shift of cell.day.shifts"
              :key="shift.id"
              :date="cell.date"
              :shift="shift"
              @edit="editShift(cell, shift)"
              @delete="deleteShift(cell, shift)"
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
import { schedulerGridStateKey } from '../composables/useSchedulerGridState';
import { schedulerTimeZoneKey } from '../composables/useSchedulerTimeZone';
import { SchedulerView } from '../enums/SchedulerView';
import { hasAbsence } from '../scripts/agentsWithDays';
import { isActiveCell } from '../scripts/cell';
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
			loading?: boolean;
			views?: SchedulerView[];
			canDeleteAbsence?: boolean;
		}
	>(),
	{
		views: () => Object.values(SchedulerView),
		canDeleteAbsence: true,
	},
);

const view = defineModel<SchedulerView>('view', {
	default: SchedulerView.Week,
});

/** [Claude] Any day of the shown period, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

const selectedIds = defineModel<string[]>('selectedIds', {
	default: () => [],
});

/** [Claude] The page does the actions. Delete by `shift.etag` / `day.absenceId`. */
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
	loadMore: [];
	/** [Claude] Also on the first render: the page loads the agents for this range. */
	change: [
		date: WfmDateRange,
	];
}>();

provide(
	schedulerTimeZoneKey,
	computed(() => props.calendar?.timeZone || getUserTimeZone()),
);

/** [Claude] Kept here so it stays when the view changes. */
const forecastCollapsed = ref(false);

const schedulerPopover = useTemplateRef('schedulerPopover');

const cell = ref<SchedulerCellSelection | null>(null);

const absenceDay = computed(() =>
	hasAbsence(cell.value?.day) ? cell.value.day : undefined,
);

/** [Claude] Not passed through the views' slots, see `useSchedulerGridState`. */
provide(schedulerGridStateKey, {
	activeCell: cell,
	selectedIds,
	forecastCollapsed,
});

/** [Claude] A repeat click only closes the popover: setting the same cell again costs one more grid render. */
const select = (event: MouseEvent, selection: SchedulerCellSelection) => {
	if (!selection.day?.shifts?.length && !hasAbsence(selection.day)) return;
	if (
		isActiveCell({
			activeCell: cell.value,
			agentId: selection.agent.id,
			timestamp: selection,
		})
	) {
		schedulerPopover.value?.hide();
		return;
	}
	cell.value = selection;
	schedulerPopover.value?.show(event);
};

const selectAll = () => {
	selectedIds.value = props.agents
		.map(({ agent }) => agent?.id)
		.filter((id): id is string => !!id);
};

/** [Claude] Day also loads the day before: its night shift goes on into hours 0–5. */
const changeDays = ({ start, end }: SchedulerGridEmits['change'][0]) => {
	const firstDay = parseISO(start);
	emit('change', {
		from: dateToUtcDayTimestamp(
			view.value === SchedulerView.Day ? subDays(firstDay, 1) : firstDay,
		),
		to: dateToUtcDayTimestamp(parseISO(end)),
	});
};

const saveAbsence = (
	selection: SchedulerCellSelection,
	change: SchedulerAbsenceChange,
) => {
	emit('save-absence', selection, change);
	schedulerPopover.value?.hide();
};

const deleteAbsence = (selection: SchedulerCellSelection) => {
	emit('delete-absence', selection);
	schedulerPopover.value?.hide();
};

const editShift = (
	selection: SchedulerCellSelection,
	shift: WfmAgentScheduleShift,
) => {
	emit('edit-shift', selection, shift);
	schedulerPopover.value?.hide();
};

const deleteShift = (
	selection: SchedulerCellSelection,
	shift: WfmAgentScheduleShift,
) => {
	emit('delete-shift', selection, shift);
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

.wt-scheduler__overlay-loader {
  position: absolute;
  right: 0;
  bottom: var(--spacing-sm);
  left: 0;
  display: flex;
  justify-content: center;
  pointer-events: none;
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

.wt-scheduler :deep(.q-calendar-scheduler__day),
.wt-scheduler :deep(.q-calendar-resource__resource--interval) {
  min-height: var(--wt-scheduler-cell-height);
}

.wt-scheduler :deep(.q-calendar-scheduler__day.wt-scheduler-weekend),
.wt-scheduler :deep(.wt-scheduler-weekend .q-calendar-resource__resource--interval) {
  background: var(--wt-scheduler-weekend-background-color);
}
</style>
