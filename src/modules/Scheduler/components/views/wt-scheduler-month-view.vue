<template>
  <q-calendar-scheduler
    v-model="date"
    :model-resources="agents.map(({ agent }) => agent)"
    :locale="locale"
    :view="SchedulerView.Month"
    no-active-date
    class="wt-scheduler-month-view"
  >
    <template #head-resources>
      {{ t('objects.resource', 2) }}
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
import { useI18n } from 'vue-i18n';

import { SchedulerView } from '../../enums/SchedulerView';
import type { SchedulerViewProps } from '../../types/Scheduler';
import WtSchedulerAgent from '../wt-scheduler-agent.vue';

defineProps<SchedulerViewProps>();

const date = defineModel<string>('date', {
	required: true,
});

const { t, locale } = useI18n();
</script>

<style scoped>
.wt-scheduler-month-view {
  flex: 1;
  min-height: 0;
}
</style>
