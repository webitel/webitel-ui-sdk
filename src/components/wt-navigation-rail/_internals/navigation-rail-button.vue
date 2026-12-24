<template>
  <wt-badge
    :value="item.badge ? String(item.badge.value) : undefined"
    :hidden="!item.badge"
    :color="item.badge?.color ?? BadgeColor.SUCCESS"
    :size="ComponentSize.MD"
    class="navigation-rail-button__badge"
  >
    <wt-button
      v-tooltip.right="{ value: item.label, disabled: !item.label || item.disabled }"
      :class="{ 'navigation-rail-button--active': active }"
      :aria-label="item.label"
      :aria-current="active ? 'page' : undefined"
      :disabled="item.disabled"
      :icon="item.icon"
      :size="ComponentSize.SM"
      :variant="ButtonVariant.TEXT"
      class="navigation-rail-button"
      @click="emit('select', item)"
    />
  </wt-badge>
</template>

<script setup lang="ts">
import {
	BadgeColor,
	ButtonVariant,
	ComponentSize,
} from '@webitel/ui-sdk/enums';
import vTooltip from 'primevue/tooltip';
import WtBadge from '../../wt-badge/wt-badge.vue';
import WtButton from '../../wt-button/wt-button.vue';
import type { NavigationRailItem } from '../types/WtNavigationRail';

defineProps<{
	item: NavigationRailItem;
	active?: boolean;
}>();

const emit = defineEmits<{
	select: [
		item: NavigationRailItem,
	];
}>();
</script>

<style scoped>
/* wt-button theme colors are overridden with navigation rail tokens */
.navigation-rail-button.p-button.p-button-text {
  --icon-color: var(--wt-navigation-rail-button-icon-color);
  background: transparent;
  color: var(--wt-navigation-rail-button-icon-color);
}

.navigation-rail-button.p-button.p-button-text:not(:disabled):hover {
  --icon-color: var(--wt-navigation-rail-button-icon-color);
  background: var(--wt-navigation-rail-button-background--hover);
}

.navigation-rail-button.p-button.p-button-text:not(:disabled):active {
  --icon-color: var(--wt-navigation-rail-button-icon-color);
  background: var(--wt-navigation-rail-button-background--pressed);
}

.navigation-rail-button--active.p-button.p-button-text,
.navigation-rail-button--active.p-button.p-button-text:not(:disabled):active {
  --icon-color: var(--wt-navigation-rail-button-icon-color--active);
  background: var(--wt-navigation-rail-button-background--active);
}

.navigation-rail-button--active.p-button.p-button-text:not(:disabled):hover {
  --icon-color: var(--wt-navigation-rail-button-icon-color--active-hover);
  background: var(--wt-navigation-rail-button-background--active-hover);
}

/* [Claude] badge is a sibling of the button inside the wt-badge wrapper; place it by rail tokens instead of wt-badge's top-right overlay */
.navigation-rail-button__badge :deep(.wt-badge) {
  top: var(--wt-navigation-rail-badge-offset-y);
  right: auto;
  left: var(--wt-navigation-rail-badge-offset-x);
  min-width: var(--wt-navigation-rail-badge-size);
  height: var(--wt-navigation-rail-badge-size);
  padding: 0 var(--wt-navigation-rail-badge-padding-x);
  line-height: var(--wt-navigation-rail-badge-size);
}
</style>
