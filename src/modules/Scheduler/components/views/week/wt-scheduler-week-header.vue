<template>
  <wt-scheduler-header
    :date="date"
    :month-days="monthDays"
  >
    <div class="wt-scheduler-header__cell typo-body-2-bold">
      {{ day }}
    </div>
    <!-- [Claude] The working-day hours go here later; the cells stay empty for now. -->
    <div class="wt-scheduler-week-header__hours">
      <div class="wt-scheduler-header__cell wt-scheduler-week-header__dummy" />
      <div class="wt-scheduler-header__cell wt-scheduler-week-header__dummy" />
    </div>
  </wt-scheduler-header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { formatDayLabel } from '../../../scripts/period';
import type { SchedulerHeaderProps } from '../../../types/Scheduler';
import WtSchedulerHeader from '../internal/wt-scheduler-header.vue';

const props = defineProps<SchedulerHeaderProps>();

const { locale } = useI18n();

const day = computed(() =>
	formatDayLabel(props.date, locale.value, {
		day: 'numeric',
		weekday: 'short',
	}),
);
</script>

<style scoped>
.wt-scheduler-week-header__hours {
  display: flex;
}

.wt-scheduler-week-header__dummy {
  flex: 1;
}
</style>
