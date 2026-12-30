<template>
  <wt-scheduler-header
    :date="date"
    :month-days="monthDays"
  >
    <div class="wt-scheduler-header__cell wt-scheduler-header__date wt-scheduler-day-header__day typo-body-2-bold">
      {{ day }}
    </div>
    <div class="wt-scheduler-header__cell">
      {{ hour }}
    </div>
  </wt-scheduler-header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { formatDayLabel } from '../../../scripts/period';
import type { SchedulerHeaderProps } from '../../../types/Scheduler';
import WtSchedulerHeader from '../_internals/wt-scheduler-header.vue';

const props = defineProps<
	SchedulerHeaderProps & {
		/** [Claude] As QCalendar formats it, e.g. «9 AM». */
		hour?: string;
	}
>();

const { locale } = useI18n();

const day = computed(() =>
	props.monthDays
		? formatDayLabel({
				date: props.date,
				locale: locale.value,
				options: {
					day: 'numeric',
					weekday: 'short',
				},
			})
		: '',
);
</script>

<style scoped>
/* [Claude] One day over all its hours: no lines between the hours, the label goes on into the next ones. */
.wt-scheduler-header__cell.wt-scheduler-day-header__day {
  overflow: visible;
  border-right: none;
}
</style>
