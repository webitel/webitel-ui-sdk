<script setup>
import { ref } from 'vue';

import { ComponentDensity } from '@webitel/ui-sdk/enums';

const width = ref(240);
const density = ref(ComponentDensity.DEFAULT);
const items = Array.from(
	{
		length: 30,
	},
	(_, index) => `Item ${index + 1}`,
);
</script>

<template>
  <div style="display: flex; gap: 8px; margin-bottom: 8px">
    <wt-button
      v-for="mode in Object.values(ComponentDensity)"
      :key="mode"
      :color="density === mode ? 'primary' : 'secondary'"
      @click="density = mode"
    >
      {{ mode }}
    </wt-button>
  </div>
  <!-- Docs content is ~640px wide: with the default 320px min width both layouts are already at their minimum, so the example lowers it to leave room to resize. -->
  <div
    style="display: flex; gap: 16px; height: 240px; padding: 16px; background: var(--wt-page-background-color); --wt-layout-min-width: 160px"
  >
    <wt-layout :default-width="240" :density="density" resizable @resize="width = $event">
      <wt-content-wrapper>Resizable: {{ width }}px</wt-content-wrapper>
      <wt-content-wrapper scrollable>
        <div v-for="item in items" :key="item">{{ item }}</div>
      </wt-content-wrapper>
    </wt-layout>
    <wt-layout :density="density">
      <wt-content-wrapper>Fluid</wt-content-wrapper>
    </wt-layout>
  </div>
</template>
