<template>
  <!-- [Claude] drag the bottom-right corner to resize and see chip «+N» / wrapping -->
  <div class="example-action-bar-new">
    <wt-action-bar-new
      :current="current"
      :tabs="tabs"
      @change="current = $event"
    />
    <component :is="current.component" />
  </div>
</template>

<script setup>
import { provideActionBarNew } from '__lib__/composables';
import { markRaw, shallowRef } from 'vue';

import FormTab from './example-action-bar-new-form-tab.vue';
import TableTab from './example-action-bar-new-table-tab.vue';

// [Claude] page: provides the context, renders the bar + current tab side by side
provideActionBarNew();

const tabs = [
	{
		value: 'table',
		text: 'Table',
		component: markRaw(TableTab),
	},
	{
		value: 'form',
		text: 'Form',
		component: markRaw(FormTab),
	},
	...[
		'Work log',
		'State history',
		'Screen recordings',
		'Screenshots',
	].map((text) => ({
		value: text,
		text,
		component: markRaw(TableTab),
	})),
];

const current = shallowRef(tabs[0]);
</script>

<style scoped>
.example-action-bar-new {
  resize: horizontal;
  border: 1px dashed var(--secondary-color);
  min-width: 120px;
  max-width: 100%;
  overflow: hidden;
}
</style>
