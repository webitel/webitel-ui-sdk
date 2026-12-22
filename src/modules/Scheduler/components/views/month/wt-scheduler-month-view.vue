<template>
  <q-calendar-scheduler
    :model-value="date"
    :model-resources="agents"
    :locale="locale"
    :view="SchedulerView.Month"
    no-active-date
    :resource-min-height="0"
    class="wt-scheduler-month-view"
    @click-day-resource="select"
  >
    <template #head-resources>
      {{ t('objects.resource', 2) }}
    </template>

    <template #head-day="{ scope: { timestamp } }">
      <wt-scheduler-month-header
        :date="timestamp.date"
        :month-days="getMonthDays({ date: timestamp.date, view: SchedulerView.Month, around: date })"
      />
    </template>

    <template #resource-label="{ scope: { resource: agent } }">
      <wt-scheduler-agent :agent="agent" />
    </template>

    <template #day="{ scope: { timestamp, resource } }">
      <slot
        name="day"
        :agent="resource"
        :date="timestamp.date"
      >
        <wt-scheduler-cell
          :day="resource.days[timestamp.date]"
          :view="SchedulerView.Month"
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
import { getMonthDays } from '../../../scripts/period';
import type {
	SchedulerCellClick,
	SchedulerGridEmits,
	SchedulerGridProps,
} from '../../../types/Scheduler';
import WtSchedulerCell from '../../cell/wt-scheduler-cell.vue';
import WtSchedulerAgent from '../../wt-scheduler-agent.vue';
import WtSchedulerMonthHeader from './wt-scheduler-month-header.vue';

const props = defineProps<SchedulerGridProps>();

/** [Claude] Any day of the shown month, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

const emit = defineEmits<SchedulerGridEmits>();

const { t, locale } = useI18n();

const agents = computed(() => toAgentsWithDays(props.agents));

const select = (click: SchedulerCellClick) =>
	emit('select', click.event, getCellSelection(click));
</script>

<style scoped>
.wt-scheduler-month-view {
  flex: 1;
  min-height: 0;
}
</style>
