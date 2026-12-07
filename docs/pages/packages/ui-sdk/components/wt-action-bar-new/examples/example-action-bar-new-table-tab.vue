<template>
  <!-- [Claude] tab: actions as a usual template; the bar sets their order, not this template -->
  <wt-action-bar-new-actions>
    <wt-search-bar
      :value="search"
      collapsible
      size="sm"
      @input="search = $event"
    />
    <wt-icon-action
      action="delete"
      :disabled="!selected.length"
      @click="selected.pop()"
    />
    <wt-icon-action
      action="refresh"
      @click="selected = []"
    />
    <wt-badge :hidden="!selected.length">
      <wt-icon-action action="filters" />
    </wt-badge>
    <wt-icon-action
      action="add"
      @click="selected.push(selected.length)"
    />
  </wt-action-bar-new-actions>

  <p>Selected: {{ selected.length }}</p>
</template>

<script setup>
import { ref } from 'vue';

const selected = ref([]);
const search = ref('');
</script>
