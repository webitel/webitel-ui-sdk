<template>
  <q-calendar-scheduler
    :model-value="date"
    :model-resources="getAgents"
    :locale="locale"
    :view="SchedulerView.Month"
    no-active-date
    class="wt-scheduler-month-view"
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
      />
    </template>
  </q-calendar-scheduler>
</template>

<script setup lang="ts">
import { QCalendarScheduler } from '@quasar/quasar-ui-qcalendar/QCalendarScheduler';
import type { WfmLookupEntity } from '@webitel/api-services/gen/models';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { SchedulerView } from '../../../enums/SchedulerView';
import { getMonthDays } from '../../../scripts/period';
import type { SchedulerViewProps } from '../../../types/Scheduler';
import WtSchedulerAgent from '../../wt-scheduler-agent.vue';
import WtSchedulerMonthHeader from './wt-scheduler-month-header.vue';

const props = defineProps<SchedulerViewProps>();

/** [Claude] Any day of the shown month, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});

const { t, locale } = useI18n();

/** [Claude] The calendar's resources: the agents of the schedules, without the schedules that have no agent. */
const getAgents = computed(() =>
	props.agents
		.map(({ agent }) => agent)
		.filter((agent): agent is WfmLookupEntity => !!agent),
);
</script>

<style scoped>
.wt-scheduler-month-view {
  flex: 1;
  min-height: 0;
}
</style>
