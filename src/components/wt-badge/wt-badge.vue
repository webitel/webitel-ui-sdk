<template>
  <span :class="{ 'wt-badge-wrapper': $slots.default }">
    <span
      v-if="$slots.default"
      class="wt-badge-trigger"
    >
      <slot />
    </span>
    <p-badge
      v-if="!props.hidden"
      :value="props.value"
      :class="[
        props.color && `wt-badge--color-${props.color}`,
        { 'wt-badge--overlay': $slots.default, 'wt-badge--no-padding': $slots['badge-content'] },
				`wt-badge--size-${size}`,
      ]"
      class="wt-badge"
    >
      <slot name="badge-content" />
    </p-badge>
  </span>
</template>

<script setup lang="ts">
import PBadge from 'primevue/badge';
import { BadgeColor, ComponentSize } from '../../enums';

interface Props {
	value?: string | number;
	color?: BadgeColor | null;
	size?: ComponentSize;
	hidden?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
	value: '',
	color: BadgeColor.ERROR,
	size: ComponentSize.SM,
	hidden: false,
});
</script>

<style scoped>
.wt-badge-wrapper {
  position: relative;
  display: inline-flex;
}

.wt-badge {
	display: flex;
}

.wt-badge-trigger {
  display: flex;
  flex: 1;
}

.wt-badge--overlay {
  position: absolute;
  top: 0;
  right: 0;
}

.wt-badge--no-padding {
  padding: 0;
}
</style>
