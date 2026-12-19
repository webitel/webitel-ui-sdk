<template>
  <!-- [Claude] QCalendarResource, not the scheduler: the day is split into the hours of the schedule. -->
  <q-calendar-resource
    :model-value="date"
    :model-resources="getAgents"
    :locale="locale"
    :interval-minutes="minutesInHour"
    :interval-start="hours.start"
    :interval-count="hours.count"
    :interval-header-height="HEADER_HEIGHT"
    short-interval-label
    no-active-date
    class="wt-scheduler-day-view"
  >
    <template #head-resources>
      {{ t('objects.resource', 2) }}
    </template>

    <template #interval-label="{ scope: { timestamp, index, label: hour } }">
      <wt-scheduler-day-header
        :date="timestamp.date"
        :month-days="index === 0 ? hours.count : 0"
        :hour="hour"
      />
    </template>

    <template #resource-label="{ scope: { resource: agent } }">
      <wt-scheduler-agent :agent="agent" />
    </template>

    <template #resource-intervals="{ scope: { resource } }">
      <slot
        name="day"
        :agent="resource"
        :date="date"
      />
    </template>
  </q-calendar-resource>
</template>

<script setup lang="ts">
import { QCalendarResource } from '@quasar/quasar-ui-qcalendar/QCalendarResource';
import type { WfmLookupEntity } from '@webitel/api-services/gen/models';
import { minutesInDay, minutesInHour } from 'date-fns/constants';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import type { SchedulerViewProps } from '../../../types/Scheduler';
import WtSchedulerAgent from '../../wt-scheduler-agent.vue';
import WtSchedulerDayHeader from './wt-scheduler-day-header.vue';

const props = defineProps<SchedulerViewProps>();

/** [Claude] The shown day, `YYYY-MM-DD`. */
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

/** [Claude] `startTimeAt – endTimeAt`: `540 – 1260` → `{ start: 9, count: 12 }`, none → `{ start: 0, count: 24 }`, `1320 – 360` → `{ start: 22, count: 8 }`. */
const hours = computed(() => {
	const start = Math.floor(
		Number(props.schedule.startTimeAt ?? 0) / minutesInHour,
	);
	const end = Math.ceil(
		Number(props.schedule.endTimeAt ?? minutesInDay) / minutesInHour,
	);
	return {
		start,
		count:
			end > start ? end - start : end - start + minutesInDay / minutesInHour,
	};
});

/** [Claude] Header height from the design. QCalendarResource fixes it (20px by default); the week and month scheduler grows with its content. */
const HEADER_HEIGHT = 51;
</script>

<style scoped>
.wt-scheduler-day-view {
  flex: 1;
  min-height: 0;
}
</style>
