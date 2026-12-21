<script setup>
import { useOverflowTooltip } from '@webitel/ui-sdk/composables';

const text = 'A long queue name that does not fit into the cell';

const { overflowTooltip, checkOverflow } = useOverflowTooltip(
	() => text,
	(el) => el,
);
</script>

<template>
  <div class="example-tooltip-truncated">
    <span
      v-tooltip="overflowTooltip"
      class="example-tooltip-truncated__text"
      @pointerenter="checkOverflow"
    >
      {{ text }}
    </span>
  </div>
</template>

<style scoped>
.example-tooltip-truncated {
  width: 200px;
  resize: horizontal;
  overflow: hidden;
  padding: var(--spacing-xs);
  border: 1px dashed var(--border-color, currentColor);
}

.example-tooltip-truncated__text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
