<template>
  <div class="wt-scheduler-date-navigator">
    <wt-button
      v-tooltip="t('webitelUI.pagination.prev')"
      :disabled="isPrevDisabled"
      :color="ButtonColor.SECONDARY"
      :variant="ButtonVariant.TEXT"
      :size="ComponentSize.XS"
      icon="arrow-left"
      @click="goToPrev"
    />
    <wt-button
      v-tooltip="t('webitelUI.pagination.next')"
      :disabled="isNextDisabled"
      :color="ButtonColor.SECONDARY"
      :variant="ButtonVariant.TEXT"
      :size="ComponentSize.XS"
      icon="arrow-right"
      @click="goToNext"
    />
    <span class="typo-body-2-bold">{{ label }}</span>
  </div>
</template>

<script setup lang="ts">
import type { WfmWorkingSchedule } from '@webitel/api-services/gen/models';
import { getToday, utcDayTimestampToIsoDay } from '@webitel/api-services/utils';
import { parseISO } from 'date-fns';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import WtButton from '../../../../components/wt-button/wt-button.vue';
import { ButtonColor, ButtonVariant, ComponentSize } from '../../../../enums';
import { useSchedulerTimeZone } from '../../composables/useSchedulerTimeZone';
import { SchedulerView } from '../../enums/SchedulerView';
import { periods, toIsoDay } from '../../scripts/period';

const props = defineProps<{
	view: SchedulerView;
	/** [Claude] None on the Agents page: no navigation bounds. */
	schedule?: WfmWorkingSchedule;
}>();

/** [Claude] Any day of the shown period, `YYYY-MM-DD`. */
const date = defineModel<string>({
	required: true,
});

const { t, locale } = useI18n();

const timeZone = useSchedulerTimeZone();

const period = computed(() => periods[props.view]);
const day = computed(() => parseISO(date.value));
const start = computed(() => period.value.start(day.value));
const end = computed(() => period.value.end(day.value));

const label = computed(() =>
	props.view === SchedulerView.Day && date.value === getToday(timeZone.value)
		? t('reusable.today')
		: new Intl.DateTimeFormat(locale.value, period.value.label).formatRange(
				start.value,
				end.value,
			),
);

const isPrevDisabled = computed(
	() =>
		!!props.schedule?.startDateAt &&
		toIsoDay(start.value) <=
			utcDayTimestampToIsoDay(props.schedule.startDateAt),
);
const isNextDisabled = computed(
	() =>
		!!props.schedule?.endDateAt &&
		toIsoDay(end.value) >= utcDayTimestampToIsoDay(props.schedule.endDateAt),
);

const goToPrev = () => {
	date.value = toIsoDay(period.value.add(day.value, -1));
};
const goToNext = () => {
	date.value = toIsoDay(period.value.add(day.value, 1));
};
</script>

<style scoped>
.wt-scheduler-date-navigator {
  display: flex;
  align-items: center;
  gap: var(--wt-scheduler-controls-group-gap);
}
</style>
