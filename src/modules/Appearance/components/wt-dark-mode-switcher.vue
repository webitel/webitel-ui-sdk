<script setup>
import { nextTick, ref } from 'vue';

import WtIcon from '../../../components/wt-icon/wt-icon.vue';
import WtSwitcher from '../../../components/wt-switcher/wt-switcher.vue';

const emit = defineEmits([
	'changedMode',
]);

const mode = ref('light');

const setMode = (value) => {
	if (value === 'dark') {
		mode.value = 'dark';
		document.documentElement.classList.add('theme--dark');
		localStorage.setItem('theme', 'dark');
	} else {
		mode.value = 'light';
		document.documentElement.classList.remove('theme--dark');
		localStorage.setItem('theme', 'light');
	}
	emit('changedMode', value);
};

const SWITCHING_CLASS = 'theme--switching';

const switchModeSmoothly = (value) => {
	const reducedMotion = window.matchMedia?.(
		'(prefers-reduced-motion: reduce)',
	).matches;

	if (!document.startViewTransition || reducedMotion) {
		setMode(value);
		return;
	}

	const root = document.documentElement;
	root.classList.add(SWITCHING_CLASS);

	const transition = document.startViewTransition(async () => {
		setMode(value);
		await nextTick();
	});

	transition.finished.finally(() => root.classList.remove(SWITCHING_CLASS));
};

const toggleDarkMode = () => {
	switchModeSmoothly(mode.value === 'light' ? 'dark' : 'light');
};

const cachedTheme = localStorage.getItem('theme');

if (cachedTheme) {
	setMode(cachedTheme);
} else {
	setMode('light');
}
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
