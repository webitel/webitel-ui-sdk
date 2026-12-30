<template>
  <wt-scheduler-header
    :date="date"
    :month-days="monthDays"
  >
    <div class="wt-scheduler-header__cell wt-scheduler-header__date wt-scheduler-month-header__cell typo-body-2-bold">
      {{ weekday }}
    </div>
    <div class="wt-scheduler-header__cell wt-scheduler-header__date wt-scheduler-month-header__cell">
      {{ day }}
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

const weekday = computed(() =>
	formatDayLabel({
		date: props.date,
		locale: locale.value,
		options: {
			weekday: 'short',
		},
	}),
);

const day = computed(() =>
	formatDayLabel({
		date: props.date,
		locale: locale.value,
		options: {
			day: 'numeric',
		},
	}),
);
</script>

<style scoped>
.wt-scheduler-header__cell.wt-scheduler-month-header__cell {
  padding: 0;
  text-align: center;
}
</style>
