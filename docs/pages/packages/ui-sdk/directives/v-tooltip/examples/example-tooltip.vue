<script setup>
const authorName = 'Emily Johnson';
const failureMessage = '';
</script>

<template>
  <div class="example-tooltip">
    <wt-icon-btn
      v-tooltip="'Delete'"
      icon="bucket"
    />
    <wt-avatar
      v-tooltip.top="authorName"
      :username="authorName"
      size="sm"
    />
    <wt-chip v-tooltip="{ value: failureMessage, disabled: !failureMessage }">
      No tooltip
    </wt-chip>
  </div>
</template>

<style scoped>
.example-tooltip {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}
</style>
