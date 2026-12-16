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
import { isToday, parseISO } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { SchedulerView } from '../enums/SchedulerView';
import { formatDate, periods } from '../scripts/period';
import type { SchedulerScheduleProps } from '../types/Scheduler';

const props = defineProps<
	SchedulerScheduleProps & {
		view: SchedulerView;
	}
>();

/** [Claude] Any day of the shown period, `YYYY-MM-DD`. */
const date = defineModel<string>({
	required: true,
});

const { t, locale } = useI18n();

/** [Claude] A contract date is 00:00 UTC of the day in epoch ms, so its UTC day is the day itself. */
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
