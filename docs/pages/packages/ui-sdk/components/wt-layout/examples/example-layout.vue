<script setup>
import { ref } from 'vue';

import { ComponentDensity } from '@webitel/ui-sdk/enums';

const width = ref(320);
const size = ref(ComponentDensity.DEFAULT);
</script>

<template>
  <div style="display: flex; gap: 8px; margin-bottom: 8px">
    <wt-button
      v-for="mode in Object.values(ComponentDensity)"
      :key="mode"
      :color="size === mode ? 'primary' : 'secondary'"
      @click="size = mode"
    >
      {{ mode }}
    </wt-button>
  </div>
  <div style="display: flex; gap: 16px; height: 240px; padding: 16px; background: var(--wt-page-background-color)">
    <wt-layout :default-width="320" :size="size" resizable @resize="width = $event">
      <wt-content-wrapper>Resizable: {{ width }}px</wt-content-wrapper>
    </wt-layout>
    <wt-layout :size="size">
      <wt-content-wrapper>Fluid</wt-content-wrapper>
    </wt-layout>
  </div>
</template>
