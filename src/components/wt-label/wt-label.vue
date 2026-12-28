<template>
  <label
    :class="{
      'wt-label--invalid': invalid,
      'wt-label--disabled': disabled,
      'wt-label--required': required,
    }"
    class="wt-label typo-subtitle-2"
  >
    <slot />

    <wt-hint
      v-if="hint"
      :text="hint"
    />
  </label>
</template>

<script lang="ts" setup>
import WtHint from '../wt-hint/wt-hint.vue';

defineProps<{
	/**
	 * Disables the label
	 * @type {boolean}
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * Changes label visual style to invalid (red)
	 * @type {boolean}
	 * @default false
	 */
	invalid?: boolean;
	/**
	 * Marks the label as required
	 * @type {boolean}
	 * @default false
	 */
	required?: boolean;
	/**
	 * Adds wt-icon-btn with tooltip value, passed as prop
	 * @type {string}
	 */
	hint?: string;
}>();
</script>

<style scoped>
.wt-label {
  display: flex;
  align-items: center;
  cursor: text;
  transition: var(--transition);
  color: var(--wt-label-color);
  padding: var(--wt-label-padding);
}

.wt-label--disabled {
	color: var(--wt-label-disabled-color);
}

.wt-label--invalid {
  color: var(--wt-label-error-color);
}

.wt-label--required::after {
  content: '*';
}

.wt-hint {
  margin-left: var(--spacing-2xs);
}
</style>
