<template>
  <div>{{ label }}</div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { useUserStatusOptions } from '../../composables/useUserStatusOptions';

const props = defineProps<{
	value: string;
}>();

const { options } = useUserStatusOptions();

const label = computed(
	() =>
		options.value.find(({ value }) => value === props.value)?.label ??
		props.value,
);
</script>

<style scoped></style>
