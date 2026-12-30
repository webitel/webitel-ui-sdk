<template>
  <wt-scheduler-agents-header
    :total="total"
    @select-all="emit('selectAll')"
  />
  <wt-scheduler-forecast-label v-if="hasForecast" />
</template>

<script setup lang="ts">
import WtSchedulerForecastLabel from '../../forecast/wt-scheduler-forecast-label.vue';
import WtSchedulerAgentsHeader from '../../wt-scheduler-agents-header.vue';

defineProps<{
	total?: string;
	hasForecast?: boolean;
}>();

const emit = defineEmits<{
	selectAll: [];
}>();
</script>
