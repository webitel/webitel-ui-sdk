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
