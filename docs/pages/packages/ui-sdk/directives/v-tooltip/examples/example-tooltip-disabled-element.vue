<script setup>
import { ref } from 'vue';

const disabled = ref(true);
const loading = ref(false);
</script>

<template>
  <div class="example-tooltip-disabled-element">
    <wt-button
      v-tooltip="{ value: 'Save changes', disabled: disabled || loading }"
      :disabled="disabled"
      :loading="loading"
    >
      Save
    </wt-button>
    <wt-checkbox
      v-model:selected="disabled"
      label="disabled"
    />
    <wt-checkbox
      v-model:selected="loading"
      label="loading"
    />
  </div>
</template>

<style scoped>
.example-tooltip-disabled-element {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}
</style>
