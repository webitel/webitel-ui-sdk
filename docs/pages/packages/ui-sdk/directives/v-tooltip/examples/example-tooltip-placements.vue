<template>
  <div class="example-tooltip-placements">
    <wt-button v-tooltip="'Right (default)'">Default</wt-button>
    <wt-button v-tooltip.top="'Top'">Top</wt-button>
    <wt-button v-tooltip.bottom="'Bottom'">Bottom</wt-button>
    <wt-button v-tooltip.left="'Left'">Left</wt-button>
    <wt-button v-tooltip.right.focus="'Shown on focus, not hover'">Focus me</wt-button>
  </div>
</template>

<style scoped>
.example-tooltip-placements {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
}
</style>
