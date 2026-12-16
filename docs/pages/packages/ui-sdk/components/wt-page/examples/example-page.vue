<script setup>
import { ref } from 'vue';

import { ComponentDensity } from '@webitel/ui-sdk/enums';

const isSidePanelShown = ref(true);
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
  <div style="height: 480px">
    <wt-page :density="density">
      <template #header>
        <div style="height: 40px; background: lightblue" />
      </template>
      <wt-layout :default-width="320" resizable>
        <wt-content-wrapper align="stretch">
          <wt-button @click="isSidePanelShown = !isSidePanelShown">
            Toggle side layout
          </wt-button>
        </wt-content-wrapper>
      </wt-layout>
      <wt-layout>
        <wt-content-wrapper>Fluid</wt-content-wrapper>
      </wt-layout>
      <wt-layout v-if="isSidePanelShown" :default-width="320">
        <wt-content-wrapper>Fixed 320px</wt-content-wrapper>
      </wt-layout>
    </wt-page>
  </div>
</template>
