<template>
  <q-calendar-scheduler
    :model-value="date"
    :model-resources="agents"
    :locale="locale"
    :view="SchedulerView.Week"
    :weekdays="weekdays"
    :weekday-class="getDayClass"
    :day-class="getDayClass"
    no-active-date
    :resource-min-height="0"
    class="wt-scheduler-week-view"
    @change="emit('change', $event)"
    @click-day-resource="select"
  >
    <template #head-resources>
      <wt-scheduler-agents-header
        v-model:selected-ids="selectedIds"
        :total="total"
        @select-all="emit('selectAll')"
      />
    </template>

    <template #head-day="{ scope: { timestamp } }">
      <wt-scheduler-week-header
        :date="timestamp.date"
        :month-days="getMonthDays({ date: timestamp.date, view: SchedulerView.Week, around: date })"
      />
    </template>

    <template #resource-label="{ scope: { resource: agent, resourceIndex } }">
      <wt-scheduler-agent
        v-model:selected-ids="selectedIds"
        :agent="agent"
      />
      <!-- [Claude] On the last agent: once it is in view, the next page of agents is asked for. -->
      <wt-intersection-observer
        v-if="resourceIndex === agents.length - 1"
        :can-load-more="next"
        @next="emit('next')"
      />
    </template>

    <template #day="{ scope: { timestamp, resource } }">
      <slot
        name="day"
        :agent="resource"
        :date="timestamp.date">
        <wt-scheduler-cell
          :day="resource.days[timestamp.date]"
          :view="SchedulerView.Week"
          :is-active="isActiveCell({ activeCell, agentId: resource.id, timestamp })"
        />
      </slot>
    </template>
  </q-calendar-scheduler>
</template>

<script setup lang="ts">
import { QCalendarScheduler } from '@quasar/quasar-ui-qcalendar/QCalendarScheduler';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { SchedulerView } from '../../../enums/SchedulerView';
import { toAgentsWithDays } from '../../../scripts/agentsWithDays';
import { getCellSelection, isActiveCell } from '../../../scripts/cell';
import {
	getMonthDays,
	getToday,
	isWeekend,
	weekdays,
} from '../../../scripts/period';
import type {
	SchedulerCellClick,
	SchedulerDayScope,
	SchedulerGridEmits,
	SchedulerGridProps,
} from '../../../types/Scheduler';
import WtSchedulerCell from '../../cell/wt-scheduler-cell.vue';
import WtSchedulerAgent from '../../wt-scheduler-agent.vue';
import WtSchedulerAgentsHeader from '../../wt-scheduler-agents-header.vue';
import WtSchedulerWeekHeader from './wt-scheduler-week-header.vue';

const props = defineProps<SchedulerGridProps>();

/** [Claude] Any day of the shown week, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

const selectedIds = defineModel<string[]>('selectedIds', {
	default: () => [],
});

const emit = defineEmits<SchedulerGridEmits>();

const { locale } = useI18n();

const agents = computed(() => toAgentsWithDays(props.agents));

const select = (click: SchedulerCellClick) =>
	emit('select', click.event, getCellSelection(click));

const today = getToday();

/** [Claude] QCalendar's `weekday-class` (the header) and `day-class` (the cells): a weekend is red, today's date is blue. */
const getDayClass = ({ scope }: SchedulerDayScope) => {
	const { date } = scope.timestamp;
	return {
		'wt-scheduler-weekend': isWeekend({
			date,
			calendar: props.calendar,
			holidays: props.holidays,
		}),
		'wt-scheduler-today': date === today,
	};
};
</script>

<style scoped>
.wt-scheduler-week-view {
  flex: 1;
  min-height: 0;
}
</style>
