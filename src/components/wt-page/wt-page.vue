<template>
  <div :class="`wt-page--density-${currentDensity}`" class="wt-page">
    <div v-if="$slots.header" class="wt-page__header">
      <slot name="header" />
    </div>
    <div class="wt-page__main">
      <wt-navigation-rail
        v-if="navigationRail"
        :top-items="navigationRail.topItems"
        :bottom-items="navigationRail.bottomItems"
        :active-item-id="navigationRail.activeItemId"
        @select="emit('navigation-select', $event)"
      />
      <div class="wt-page__body">
        <!-- @slot Layouts of the page -->
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDensity } from '../../composables/useDensity/useDensity';
import type { ComponentDensity } from '../../enums';
import type { NavigationRailItem } from '../wt-navigation-rail/types/WtNavigationRail';
import WtNavigationRail from '../wt-navigation-rail/wt-navigation-rail.vue';

/**
 * Top structural level of the interface: header + body, where the body
 * distributes its width between one or more `wt-layout`s.
 * Optional navigation rail is shown at the left of the body and
 * is hidden while both of its lists are empty.
 */
const props = withDefaults(
	defineProps<{
		/** Navigation rail config, rail is not rendered when omitted */
		navigationRail?: {
			topItems?: NavigationRailItem[];
			bottomItems?: NavigationRailItem[];
			activeItemId?: string;
		};
		/**
		 * Spacing mode of the page and its body.
		 * Inherited by nested wt-layout and wt-content-wrapper.
		 * @default ComponentDensity.DEFAULT
		 */
		density?: ComponentDensity;
	}>(),
	{
		density: undefined,
	},
);

const currentDensity = useDensity(props);

const emit = defineEmits<{
	/** Fires on click of enabled navigation rail item */
	'navigation-select': [
		item: NavigationRailItem,
	];
}>();

defineSlots<{
	header?: () => unknown;
	default?: () => unknown;
}>();
</script>

<style scoped>
.wt-page {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  background: var(--wt-page-background-color);
  width: 100%;
  height: 100%;
  min-height: 0;
}

.wt-page--density-compact {
  padding: var(--wt-page-compact-padding);
  gap: var(--wt-page-compact-gap);
}

.wt-page--density-compact .wt-page__body {
  padding: var(--wt-page-compact-body-padding);
  gap: var(--wt-page-compact-body-gap);
}

.wt-page--density-default {
  padding: var(--wt-page-default-padding);
  gap: var(--wt-page-default-gap);
}

.wt-page--density-default .wt-page__body {
  padding: var(--wt-page-default-body-padding);
  gap: var(--wt-page-default-body-gap);
}

.wt-page--density-comfortable {
  padding: var(--wt-page-comfortable-padding);
  gap: var(--wt-page-comfortable-gap);
}

.wt-page--density-comfortable .wt-page__body {
  padding: var(--wt-page-comfortable-body-padding);
  gap: var(--wt-page-comfortable-body-gap);
}

.wt-page__header {
  flex: 0 0 auto;
}

.wt-page__main {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

.wt-page__body {
  display: flex;
  position: relative;
  flex: 1 1 auto;
  box-sizing: border-box;
  background: var(--wt-page-body-background-color);
  min-width: 0;
  min-height: 0;
}
</style>
