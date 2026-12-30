<template>
  <wt-scheduler-popover-wrapper :date="date">
    <template #title>
      {{ t('webitelUI.scheduler.absence') }}
    </template>
    <template #subtitle>
      {{ t(`objects.absenceType.${day.absence}`) }}
    </template>
    <template #actions>
      <wt-icon-action
        :action="IconAction.DELETE"
        :size="ComponentSize.SM"
        :disabled="!canDelete"
        @click="emit('delete')"
      />
    </template>

    <div class="wt-scheduler-absence-popover__types">
      <wt-scheduler-absence-cell
        v-for="type of absenceTypes"
        :key="type"
        :absence="type"
        :is-active="type === selectedAbsence"
        @click="selectedAbsence = type"
      />
    </div>

    <div class="wt-scheduler-absence-popover__dates">
      <wt-datepicker
        v-model="dateFrom"
        :label="t('webitelUI.scheduler.startDate')"
        :max-date="clickedDay"
        timezone="UTC"
      />
      <wt-datepicker
        v-model="dateTo"
        :label="t('webitelUI.scheduler.endDate')"
        :min-date="clickedDay"
        timezone="UTC"
      />
    </div>

    <div class="wt-scheduler-absence-popover__footer">
      <wt-button
        :color="ButtonColor.SECONDARY"
        :variant="ButtonVariant.OUTLINED"
        :size="ComponentSize.SM"
        @click="emit('cancel')"
      >
        {{ t('reusable.cancel') }}
      </wt-button>
      <wt-button
        :size="ComponentSize.SM"
        :disabled="!hasDates"
        @click="save"
      >
        {{ t('reusable.save') }}
      </wt-button>
    </div>
  </wt-scheduler-popover-wrapper>
</template>

<script setup lang="ts">
import { WfmAbsenceType } from '@webitel/api-services/gen/models';
import { utcDayTimestampToIsoDay } from '@webitel/api-services/utils';
import { toZonedTime } from 'date-fns-tz';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import WtButton from '../../../../../components/wt-button/wt-button.vue';
import WtDatepicker from '../../../../../components/wt-datepicker/wt-datepicker.vue';
import WtIconAction from '../../../../../components/wt-icon-action/wt-icon-action.vue';
import {
	ButtonColor,
	ButtonVariant,
	ComponentSize,
	IconAction,
} from '../../../../../enums';
import type {
	SchedulerAbsenceChange,
	SchedulerAbsenceDay,
} from '../../../types/Scheduler';
import WtSchedulerPopoverWrapper from '../_internals/wt-scheduler-popover-wrapper.vue';
import WtSchedulerAbsenceCell from './wt-scheduler-absence-cell.vue';

const props = defineProps<{
	/** [Claude] The clicked day, even inside a long absence. */
	day: SchedulerAbsenceDay;
	canDelete: boolean;
}>();

const emit = defineEmits<{
	save: [
		change: SchedulerAbsenceChange,
	];
	delete: [];
	cancel: [];
}>();

const { t } = useI18n();

const absenceTypes = Object.values(WfmAbsenceType).filter(
	(type) => type !== WfmAbsenceType.AbsenceTypeUnspecified,
);

const date = computed(() => utcDayTimestampToIsoDay(props.day.date));

const selectedAbsence = ref(props.day.absence);

/** [Claude] Epoch ms at 00:00 UTC: `wt-datepicker` in UTC shows and returns it as is, so it goes to the backend unchanged. */
const dateFrom = ref<number | null>(Number(props.day.date));
const dateTo = ref<number | null>(Number(props.day.date));

/** [Claude] The period must include the clicked day: Start not after it, End not before it. */
const clickedDay = toZonedTime(Number(props.day.date), 'UTC');

/** [Claude] So no date goes to the backend as `'null'`. */
const hasDates = computed(() => !!dateFrom.value && !!dateTo.value);

const save = () => {
	emit('save', {
		absence: selectedAbsence.value,
		date: {
			from: String(dateFrom.value),
			to: String(dateTo.value),
		},
	});
};
</script>

<style scoped>
.wt-scheduler-absence-popover__types,
.wt-scheduler-absence-popover__dates {
  display: flex;
  gap: var(--spacing-xs);
}

.wt-scheduler-absence-popover__dates > * {
  flex: 1;
  min-width: 0;
}

.wt-scheduler-absence-popover__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-xs);
}
</style>
