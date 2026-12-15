<template>
  <div class="wt-scheduler-date-navigator">
    <span class="typo-body-1-bold">{{ label }}</span>
    <wt-icon-btn
      :disabled="isPrevDisabled"
      icon="arrow-left"
      @click="goToPrev"
    />
    <wt-icon-btn
      :disabled="isNextDisabled"
      icon="arrow-right"
      @click="goToNext"
    />
  </div>
</template>

<script setup lang="ts">
import type { WfmWorkingSchedule } from '@webitel/api-services/gen/models';
import {
	addDays,
	addMonths,
	addWeeks,
	endOfDay,
	endOfMonth,
	endOfWeek,
	format,
	isToday,
	parseISO,
	startOfDay,
	startOfMonth,
	startOfWeek,
} from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { SchedulerView } from '../enums/SchedulerView';

const props = defineProps<{
	view: SchedulerView;
	/** [Claude] Its `startDateAt – endDateAt` bound the navigation. */
	schedule: WfmWorkingSchedule;
}>();

/** [Claude] Any day of the shown period, `YYYY-MM-DD`. */
const date = defineModel<string>({
	required: true,
});

const { t, locale } = useI18n();

// [Claude] The week starts on Sunday, as in QCalendar.
const periods = {
	[SchedulerView.Day]: {
		start: startOfDay,
		end: endOfDay,
		add: addDays,
		label: {
			dateStyle: 'long',
		},
	},
	[SchedulerView.Week]: {
		start: startOfWeek,
		end: endOfWeek,
		add: addWeeks,
		label: {
			dateStyle: 'long',
		},
	},
	[SchedulerView.Month]: {
		start: startOfMonth,
		end: endOfMonth,
		add: addMonths,
		label: {
			month: 'long',
			year: 'numeric',
		},
	},
} as const;

const formatDate = (day: Date) => format(day, 'yyyy-MM-dd');

const formatTimestamp = (timestamp?: string) =>
	timestamp ? formatInTimeZone(Number(timestamp), 'UTC', 'yyyy-MM-dd') : '';

const period = computed(() => periods[props.view]);
const day = computed(() => parseISO(date.value));
const start = computed(() => period.value.start(day.value));
const end = computed(() => period.value.end(day.value));

const label = computed(() =>
	props.view === SchedulerView.Day && isToday(day.value)
		? t('reusable.today')
		: new Intl.DateTimeFormat(locale.value, period.value.label).formatRange(
				start.value,
				end.value,
			),
);

const isPrevDisabled = computed(
	() =>
		!!props.schedule.startDateAt &&
		formatDate(start.value) <= formatTimestamp(props.schedule.startDateAt),
);
const isNextDisabled = computed(
	() =>
		!!props.schedule.endDateAt &&
		formatDate(end.value) >= formatTimestamp(props.schedule.endDateAt),
);

const goToPrev = () => {
	date.value = formatDate(period.value.add(day.value, -1));
};
const goToNext = () => {
	date.value = formatDate(period.value.add(day.value, 1));
};
</script>

<style scoped>
.wt-scheduler-date-navigator {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}
</style>
