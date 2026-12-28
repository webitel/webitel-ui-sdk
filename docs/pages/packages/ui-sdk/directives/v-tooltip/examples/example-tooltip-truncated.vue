<script setup>
import { computed, ref } from 'vue';

const text = 'A long queue name that does not fit into the cell';

const textRef = ref(null);
const isTruncated = ref(false);

const checkTruncated = () => {
	isTruncated.value = textRef.value.scrollWidth > textRef.value.clientWidth;
};

const tooltip = computed(() => ({
	value: text,
	disabled: !isTruncated.value,
}));
</script>

<template>
  <div class="example-tooltip-truncated">
    <span
      ref="textRef"
      v-tooltip="tooltip"
      class="example-tooltip-truncated__text"
      @mouseenter="checkTruncated"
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
