<template>
  <!-- [Claude] table usage: the component renders the bar itself → #actions slot, no provideActionBarNew -->
  <div class="example-action-bar-new-table">
    <wt-action-bar-new title="Agents">
      <template #actions>
        <wt-icon-action
          action="refresh"
          @click="selected = []"
        />
        <wt-icon-action
          action="delete"
          :disabled="!selected.length"
          @click="selected.pop()"
        />
        <wt-icon-action
          action="add"
          @click="selected.push(selected.length)"
        />
      </template>
    </wt-action-bar-new>
    <p>Selected: {{ selected.length }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const selected = ref([]);
</script>

<style scoped>
.example-action-bar-new-table {
  resize: horizontal;
  border: 1px dashed var(--secondary-color);
  min-width: 120px;
  max-width: 100%;
  overflow: hidden;
}
</style>
