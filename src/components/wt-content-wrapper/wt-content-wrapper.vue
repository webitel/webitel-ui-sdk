<template>
  <div
    :class="[
      `wt-content-wrapper--align-${align}`,
      `wt-content-wrapper--density-${currentDensity}`,
      { 'wt-content-wrapper--scrollable': scrollable },
    ]"
    class="wt-content-wrapper"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { useDensity } from '../../composables/useDensity/useDensity';
import type { ComponentDensity } from '../../enums';

/**
 * Structural container inside `wt-layout`: owns inner padding, gap and
 * horizontal alignment of its content. No business logic, no own visuals
 * beyond the surface.
 */
interface Props {
	align?: 'left' | 'center' | 'stretch';
	/**
	 * Spacing and corner radius mode of the wrapper.
	 * Without it, the density of the parent wt-layout or wt-page is used.
	 */
	density?: ComponentDensity;
	/**
	 * Fills the remaining height of the parent wt-layout and scrolls its
	 * content inside, so siblings above (header, action bar) stay in place.
	 */
	scrollable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
	align: 'left',
	density: undefined,
	scrollable: false,
});

const currentDensity = useDensity(props);
</script>

<style scoped>
.wt-content-wrapper {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  box-sizing: border-box;
  background: var(--wt-content-wrapper-background-color);
  min-width: 0;
}

.wt-content-wrapper--scrollable {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}

.wt-content-wrapper--density-compact {
  border-radius: var(--wt-content-wrapper-compact-border-radius);
  padding: var(--wt-content-wrapper-compact-padding);
  gap: var(--wt-content-wrapper-compact-gap);
}

.wt-content-wrapper--density-default {
  border-radius: var(--wt-content-wrapper-default-border-radius);
  padding: var(--wt-content-wrapper-default-padding);
  gap: var(--wt-content-wrapper-default-gap);
}

.wt-content-wrapper--density-comfortable {
  border-radius: var(--wt-content-wrapper-comfortable-border-radius);
  padding: var(--wt-content-wrapper-comfortable-padding);
  gap: var(--wt-content-wrapper-comfortable-gap);
}

.wt-content-wrapper--align-left {
  align-items: flex-start;
}

.wt-content-wrapper--align-center {
  align-items: center;
}

.wt-content-wrapper--align-stretch {
  align-items: stretch;
}
</style>
