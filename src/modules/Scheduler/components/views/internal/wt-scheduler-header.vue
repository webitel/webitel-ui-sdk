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
		? formatDayLabel(props.date, locale.value, {
				month: 'long',
				year: 'numeric',
			})
		: '',
);
</script>

<style scoped>
/* [Claude] The header's top line is on the whole column: on the month row it would make the labeled month 1px higher than the empty ones. */
.wt-scheduler-header {
  color: var(--text-main-color);
  border-top: var(--calendar-border);
}

/* [Claude] The month row and the rows of the view (`wt-scheduler-header__cell` in the slot). */
.wt-scheduler-header__month,
:slotted(.wt-scheduler-header__cell) {
  min-height: var(--spacing-sm);
  padding: 0 var(--spacing-2xs);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* [Claude] The line at the end of the month's columns: it parts two months of one view. */
.wt-scheduler-header__month-group {
  border-right: var(--calendar-border);
}

/* [Claude] No line on the month row: the row under it draws the line in every column. Content-box: a cell keeps one height, with text or empty. */
:slotted(.wt-scheduler-header__cell) {
  box-sizing: content-box;
  border-top: var(--calendar-border);
  border-right: var(--calendar-border);
}
</style>
