<script setup>
import { ref } from 'vue';

import { ComponentDensity } from '@webitel/ui-sdk/enums';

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
  <div style="display: flex; flex-direction: column; gap: 16px; padding: 16px; background: var(--wt-page-background-color)">
    <wt-content-wrapper
      v-for="align of ['left', 'center', 'stretch']"
      :key="align"
      :align="align"
      :density="density"
    >
      <wt-button>{{ align }}</wt-button>
    </wt-content-wrapper>
  </div>
</template>
