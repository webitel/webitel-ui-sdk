<script setup>
const count = 3;
</script>

<template>
  <div class="example-tooltip-options">
    <wt-chip v-tooltip="''">Empty</wt-chip>
    <wt-chip v-tooltip="String(count)">Number</wt-chip>
    <wt-chip v-tooltip="'First line\nSecond line'">Multi-line</wt-chip>
    <wt-chip v-tooltip="{ value: 'After 500ms', showDelay: 500 }">showDelay</wt-chip>
    <wt-chip v-tooltip="{ value: 'Select this text', autoHide: false }">autoHide</wt-chip>
    <wt-chip v-tooltip="{ value: 'Bold', class: 'example-tooltip-options__tooltip' }">class</wt-chip>
  </div>
</template>

<style scoped>
.example-tooltip-options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}
</style>

<style>
.example-tooltip-options__tooltip .p-tooltip-text {
  font-weight: 700;
}
</style>
