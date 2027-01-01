<template>
  <wt-icon-btn
    v-tooltip="text"
    :color="iconColor"
    class="wt-hint"
    icon="rounded-info"
    size="sm"
  />
</template>

<script setup lang="ts">
import vTooltip from '../../directives/tooltip/tooltip';
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';

withDefaults(
	defineProps<{
		text?: string;
		iconColor?: string;
	}>(),
	{
		text: '',
		iconColor: 'info',
	},
);
</script>
