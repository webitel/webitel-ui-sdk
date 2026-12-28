<script setup>
import { ComponentSize } from '@webitel/ui-sdk/enums';
import { ref } from 'vue';

const tabs = [
	{
		text: 'SM',
		value: ComponentSize.SM,
	},
	{
		text: 'MD',
		value: ComponentSize.MD,
	},
	{
		text: 'LG',
		value: ComponentSize.LG,
	},
];

const currentSize = ref(tabs[1]);
</script>

<template>
  <wt-tabs
    :current="currentSize"
    :tabs="tabs"
    @change="currentSize = $event"
  />

  <div style="display: flex; gap: 24px; margin-top: 10px">
    <wt-badge :size="currentSize.value">
      <div style="width: 40px; aspect-ratio: 1; background: lightblue; border-radius: 50%" />

      <template #badge-content>
        <wt-icon
          icon="tick"
          :style="{ '--icon-color': 'currentColor', width: '100%', height: '100%' }"
        />
      </template>
    </wt-badge>
  </div>
</template>

<style scoped></style>
