<script setup>
import { nextTick, ref } from 'vue';

import WtIcon from '../../../components/wt-icon/wt-icon.vue';
import WtSwitcher from '../../../components/wt-switcher/wt-switcher.vue';
import { applyTheme, getCachedTheme } from '../scripts/theme';

const emit = defineEmits([
	'changedMode',
]);

const mode = ref('light');

const setMode = (value) => {
	mode.value = applyTheme(value);
	emit('changedMode', value);
};

const SWITCHING_CLASS = 'theme--switching';

const setModeWithoutCssTransitions = async (value) => {
	const root = document.documentElement;
	root.classList.add(SWITCHING_CLASS);

	try {
		setMode(value);
		await nextTick();
		// forces a style recalc: new colors must apply before the class is removed,
		// otherwise css transitions animate them
		root.getBoundingClientRect();
	} finally {
		root.classList.remove(SWITCHING_CLASS);
	}
};

const switchModeSmoothly = (value) => {
	const reducedMotion = window.matchMedia?.(
		'(prefers-reduced-motion: reduce)',
	).matches;

	if (!document.startViewTransition || reducedMotion) {
		setModeWithoutCssTransitions(value);
		return;
	}

	document.documentElement.classList.add(SWITCHING_CLASS);
	document.startViewTransition(() => setModeWithoutCssTransitions(value));
};

const toggleDarkMode = () => {
	switchModeSmoothly(mode.value === 'light' ? 'dark' : 'light');
};

setMode(getCachedTheme());
</script>

<template>
  <div class="wt-dark-mode-switcher">
    <wt-icon icon="dark-mode" />
    <wt-switcher
      :model-value="mode === 'dark'"
      @update:model-value="toggleDarkMode"
    />
  </div>
</template>

<style lang="scss" scoped>
.wt-dark-mode-switcher {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}
</style>

<style lang="scss">
.theme--switching *,
.theme--switching *::before,
.theme--switching *::after {
  transition: none !important;
}
</style>
