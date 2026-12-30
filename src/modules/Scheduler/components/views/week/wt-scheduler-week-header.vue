<template>
  <wt-scheduler-header
    :date="date"
    :month-days="monthDays"
  >
    <div class="wt-scheduler-header__cell wt-scheduler-header__date wt-scheduler-week-header__day typo-body-2-bold">
      <span class="wt-scheduler-week-header__day-text">{{ day }}</span>
    </div>
  </wt-scheduler-header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { formatDayLabel } from '../../../scripts/period';
import type { SchedulerHeaderProps } from '../../../types/Scheduler';
import WtSchedulerHeader from '../_internals/wt-scheduler-header.vue';

const props = defineProps<SchedulerHeaderProps>();

const { locale } = useI18n();

const day = computed(() =>
	formatDayLabel({
		date: props.date,
		locale: locale.value,
		options: {
			day: 'numeric',
			weekday: 'short',
		},
	}),
);
</script>

<style scoped>
.wt-scheduler-header__cell.wt-scheduler-week-header__day {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: var(--spacing-lg);
}

.wt-scheduler-week-header__day-text {
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
