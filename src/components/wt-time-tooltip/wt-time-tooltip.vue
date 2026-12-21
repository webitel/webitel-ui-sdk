<template>
  <span
    v-if="text"
    v-tooltip="{ value: tooltipLabel, disabled: !tooltipLabel }"
    class="wt-time-tooltip"
  >
    {{ text }}
  </span>
</template>

<script setup lang="ts">
import { getUserTimeZone } from '@webitel/api-services/utils';
import { computed } from 'vue';

import { formatTimeZoneLabel } from '../../utils/timeZoneLabel';

import WtTooltip from '../wt-tooltip/wt-tooltip.vue';

const props = defineProps<{
	text?: string | null;
	label?: string;
}>();

const tooltipLabel = computed(() =>
	formatTimeZoneLabel(
		props.label === undefined ? getUserTimeZone() : props.label,
	),
);
</script>

<style scoped>
.wt-time-tooltip {
  line-height: normal;
}
</style>
