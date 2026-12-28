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
const FADING_CLASS = 'theme--fading';
// must not be shorter than the .theme--fading transition below
const FADING_CLASS_TIMEOUT = 250;

const root = document.documentElement;
let lastSwitchId = 0;
// `mode` changes only when the view transition callback runs,
// so a quick second toggle must start from the requested mode
let requestedMode = getCachedTheme();

// a newer switch still needs the class, so only the latest one may remove it
const removeClassAfterSwitch = (className, switchId) => {
	if (switchId === lastSwitchId) root.classList.remove(className);
};

const setModeWithoutCssTransitions = async (value) => {
	// each change of this class restyles the whole page: add it together with the theme
	// and remove it after the animation, so the page freezes for one restyle, not three
	root.classList.add(SWITCHING_CLASS);
	setMode(value);
	await nextTick();
	// forces a style recalc: a skipped view transition finishes right after this callback,
	// and new colors must apply before the class is removed, otherwise css transitions animate them
	root.getBoundingClientRect();
};

const setModeWithColorFade = (value, switchId) => {
	root.classList.add(FADING_CLASS);
	setMode(value);
	// css transitions start with the first painted frame, which may be slow:
	// count the timeout from the frame after it
	requestAnimationFrame(() =>
		requestAnimationFrame(() =>
			setTimeout(
				() => removeClassAfterSwitch(FADING_CLASS, switchId),
				FADING_CLASS_TIMEOUT,
			),
		),
	);
};

// runs with prefers-reduced-motion too: only opacity and colors change, nothing moves
const switchModeSmoothly = (value) => {
	lastSwitchId += 1;
	const switchId = lastSwitchId;

	if (!document.startViewTransition) {
		setModeWithColorFade(value, switchId);
		return;
	}

	const transition = document.startViewTransition(() =>
		setModeWithoutCssTransitions(value),
	);
	// rejects when a newer switch skips this transition; the theme still changes
	transition.ready.catch(() => {});
	transition.finished.finally(() =>
		removeClassAfterSwitch(SWITCHING_CLASS, switchId),
	);
};

const toggleDarkMode = () => {
	requestedMode = requestedMode === 'light' ? 'dark' : 'light';
	switchModeSmoothly(requestedMode);
};

setMode(requestedMode);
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
