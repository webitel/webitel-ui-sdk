<template>
  <div class="wt-scheduler-header typo-body-2">
    <div
      :class="{ 'wt-scheduler-header__month-group': monthDays }"
      :style="{ width: `${monthDays * 100}%` }"
      class="wt-scheduler-header__month typo-body-2-bold"
    >
      {{ month }}
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { formatDayLabel } from '../../../scripts/period';
import type { SchedulerHeaderProps } from '../../../types/Scheduler';

const props = defineProps<SchedulerHeaderProps>();

const { locale } = useI18n();

const month = computed(() =>
	props.monthDays
		? formatDayLabel({
				date: props.date,
				locale: locale.value,
				options: {
					month: 'long',
					year: 'numeric',
				},
			})
		: '',
);
</script>

<style scoped>
.wt-scheduler-header {
  color: var(--text-main-color);
}

.wt-scheduler-header__month,
:slotted(.wt-scheduler-header__cell) {
  min-height: var(--spacing-sm);
  padding: 0 var(--wt-scheduler-header-cell-padding-right) 0 var(--wt-scheduler-header-cell-padding-left);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.wt-scheduler-header__month-group {
  border-right: var(--calendar-border);
}

:slotted(.wt-scheduler-header__cell) {
  box-sizing: content-box;
  border-top: var(--calendar-border);
  border-right: var(--calendar-border);
}

.wt-scheduler-weekend :slotted(.wt-scheduler-header__cell) {
  background: var(--wt-scheduler-weekend-background-color);
}

.wt-scheduler-today :slotted(.wt-scheduler-header__date) {
  background: var(--wt-scheduler-header-today-background-color);
}
</style>
