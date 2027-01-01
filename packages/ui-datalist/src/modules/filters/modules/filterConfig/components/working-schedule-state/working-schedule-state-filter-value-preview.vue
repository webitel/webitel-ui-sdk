<template>
  <ul>
    <li
      v-for="(label, index) of arrayValues"
      :key="index"
    >
      {{ label }}
    </li>
  </ul>
</template>

<script lang="ts" setup>
import type { WfmWorkingScheduleState } from '@webitel/api-services/gen/models';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps<{
	value?: WfmWorkingScheduleState[];
}>();

const { t } = useI18n();

const arrayValues = computed<string[]>(() =>
	(props.value ?? []).map((value) =>
		t(`objects.workingScheduleState.${value}`),
	),
);
</script>

<style scoped></style>
