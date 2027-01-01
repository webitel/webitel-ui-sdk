<template>
  <wt-multi-select
    :label="labelValue"
    :options="options"
    v-model:model-value="model"
    :regle-validation="disableValidation ? undefined : r$"
    chips-view
    data-key="value"
    option-label="label"
    option-value="value"
  />
</template>

<script lang="ts" setup>
import { useRegleSchema } from '@regle/schemas';
import { WfmWorkingScheduleState } from '@webitel/api-services/gen/models';
import { WtMultiSelect } from '@webitel/ui-sdk/components';
import { computed, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { z } from 'zod';

import { WtSysTypeFilterConfig } from '../../classes/FilterConfig';

const model = defineModel<WfmWorkingScheduleState[]>();
const { t } = useI18n();

const props = defineProps<{
	filterConfig?: WtSysTypeFilterConfig;
	disableValidation?: boolean;
}>();

const { r$ } = useRegleSchema(
	model,
	z.array(z.enum(WfmWorkingScheduleState)).min(1),
	{
		autoDirty: true,
	},
);

const emit = defineEmits<{
	'update:invalid': [
		boolean,
	];
}>();

const labelValue = computed(() =>
	t(
		`webitelUI.filters.${
			props?.filterConfig?.showFilterName
				? props?.filterConfig.name
				: 'filterValue'
		}`,
	),
);

/** [Claude] the states of the WFM schedules register (US_05.02); Pending is in the contract, not in the spec */
const options = computed(() =>
	[
		WfmWorkingScheduleState.WorkingScheduleStateActive,
		WfmWorkingScheduleState.WorkingScheduleStateDraft,
		WfmWorkingScheduleState.WorkingScheduleStateArchived,
	].map((value) => ({
		value,
		label: t(`objects.workingScheduleState.${value}`),
	})),
);

onMounted(() => {
	if (!props?.disableValidation) r$.$touch();
});

watch(
	() => r$.$invalid,
	(invalid) => {
		emit('update:invalid', invalid);
	},
	{
		immediate: true,
	},
);
</script>

<style scoped></style>
