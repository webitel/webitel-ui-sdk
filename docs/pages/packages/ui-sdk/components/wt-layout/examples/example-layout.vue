<script setup>
import { ref } from 'vue';

import { ComponentDensity } from '@webitel/ui-sdk/enums';

const width = ref(320);
const density = ref(ComponentDensity.DEFAULT);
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
  <div style="display: flex; gap: 16px; height: 240px; padding: 16px; background: var(--wt-page-background-color)">
    <wt-layout :default-width="320" :density="density" resizable @resize="width = $event">
      <wt-content-wrapper>Resizable: {{ width }}px</wt-content-wrapper>
    </wt-layout>
    <wt-layout :density="density">
      <wt-content-wrapper>Fluid</wt-content-wrapper>
    </wt-layout>
  </div>
</template>
