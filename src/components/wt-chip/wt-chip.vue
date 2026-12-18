<template>
  <p-chip
    class="wt-chip typo-body-2"
    :class="[
      `p-chip-${color}`,
      {
        'p-chip--width-constrained': constrainedByWidth
      }
    ]"
    :removable="removable"
  >
    <div class="wt-chip__label">
      <slot />
    </div>
    <template #removeicon>
      <wt-icon-btn
				class="wt-chip__close-icon"
				icon="close--filled"
				:size="ComponentSize.SM"
				:color="ChipColor.ON_PRIMARY"
				@click="emit('remove', $event)"
			/>
    </template>
  </p-chip>
</template>

<script setup lang="ts">
import type { ChipProps } from 'primevue/chip';
import PChip from 'primevue/chip';
import { ChipColor, ComponentSize } from '../../enums';
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';

interface WtProps extends ChipProps {
	/**
	 * Chip color. "main" and "transfer" are chip-specific colors; the rest follow
	 * the semantic scheme. "info" renders as a light tint with dark text, like
	 * "main", rather than a solid fill.
	 * @type {ChipColor}
	 * @default ChipColor.MAIN
	 * @options ['main', 'primary', 'on-primary', 'secondary', 'success', 'warning', 'error', 'info', 'transfer']
	 */
	color?: ChipColor;
	/**
	 * Makes the chip removable
	 * @type {boolean}
	 * @default false
	 */
	removable?: boolean;
	constrainedByWidth?: boolean;
}

withDefaults(defineProps<WtProps>(), {
	color: ChipColor.MAIN,
	removable: false,
	constrainedByWidth: false,
});

const emit = defineEmits<{
	remove: [
		event: MouseEvent,
	];
}>();
</script>

<style scoped>
.wt-chip__close-icon {
  cursor: pointer;
}

.wt-chip__label {
  display: flex;
  align-items: center;
  cursor: text;
  user-select: text;
}
</style>
