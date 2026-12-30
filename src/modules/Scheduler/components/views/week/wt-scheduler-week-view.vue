<template>
  <q-calendar-scheduler
    :model-value="date"
    :model-resources="agents"
    :locale="locale"
    :view="SchedulerView.Week"
    :weekdays="weekdays"
    :weekday-class="getScopeDayClass"
    :day-class="getScopeDayClass"
    no-active-date
    :resource-min-height="0"
    class="wt-scheduler-week-view"
    @change="emit('change', $event)"
    @click-day-resource="select"
  >
    <template #head-resources>
      <wt-scheduler-head-resources
        :total="total"
        :has-forecast="!!forecast"
        @select-all="emit('selectAll')"
      />
    </template>

    <template #head-day="{ scope: { timestamp } }">
      <wt-scheduler-week-header
        :date="timestamp.date"
        :month-days="getMonthDays({ date: timestamp.date, view: SchedulerView.Week, around: date })"
      />
      <wt-scheduler-forecast-cell
        v-if="forecast"
        :forecast="forecastDays.forecast[timestamp.date] ?? 0"
        :planned="forecastDays.planned[timestamp.date] ?? 0"
        :max="forecastDays.max"
      />
    </template>

    <template #resource-label="{ scope: { resource: agent, resourceIndex } }">
      <wt-scheduler-resource-label
        :agent="agent"
        :can-delete="!!schedule"
        :can-load-more="resourceIndex === agents.length - 1 && next"
        @load-more="emit('loadMore')"
      />
    </template>

    <!-- [Claude] An empty day mounts nothing: QCalendar's cell has the color and height itself. -->
    <template #day="{ scope: { timestamp, resource } }">
      <wt-scheduler-cell
        v-if="resource.days[timestamp.date]"
        :day="resource.days[timestamp.date]"
        :view="SchedulerView.Week"
        :agent-id="resource.id"
        :date="timestamp.date"
        :hour="timestamp.hour"
      />
    </template>
  </q-calendar-scheduler>
</template>

<script setup lang="ts">
import { QCalendarScheduler } from '@quasar/quasar-ui-qcalendar/QCalendarScheduler';
import { useI18n } from 'vue-i18n';

import { useSchedulerDaysGrid } from '../../../composables/useSchedulerDaysGrid';
import { SchedulerView } from '../../../enums/SchedulerView';
import { getCellSelection } from '../../../scripts/cell';
import { getMonthDays, weekdays } from '../../../scripts/period';
import type {
	SchedulerCellClick,
	SchedulerGridEmits,
	SchedulerViewProps,
} from '../../../types/Scheduler';
import WtSchedulerCell from '../../cell/wt-scheduler-cell.vue';
import WtSchedulerForecastCell from '../../forecast/wt-scheduler-forecast-cell.vue';
import WtSchedulerHeadResources from '../_internals/wt-scheduler-head-resources.vue';
import WtSchedulerResourceLabel from '../_internals/wt-scheduler-resource-label.vue';
import WtSchedulerWeekHeader from './wt-scheduler-week-header.vue';

const props = defineProps<SchedulerViewProps>();

/** [Claude] Any day of the week, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

const emit = defineEmits<SchedulerGridEmits>();

const { locale } = useI18n();

const { agents, forecastDays, getScopeDayClass } = useSchedulerDaysGrid({
	props,
});

const select = (click: SchedulerCellClick) =>
	emit(
		'select',
		click.event,
		getCellSelection({
			click,
		}),
	);
</script>

<style scoped>
.wt-scheduler-week-view {
  flex: 1;
  min-height: 0;
}
</style>
