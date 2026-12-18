<template>
  <!--
    v-tooltip with no value shows nothing and binds no listeners, but the app's
    PrimeVue loads the tooltip tokens (--p-tooltip-*) for it, which this
    component's styles use; PrimeVue puts them on the page only for v-tooltip
  -->
  <span
    ref="activator"
    v-tooltip="null"
    v-bind="$attrs"
    class="wt-tooltip-new"
    :aria-describedby="isVisible ? tooltipId : undefined"
    @pointerenter="onPointerEnter"
    @pointerleave="hide"
    @click="hide"
  >
    <slot name="activator" />
  </span>

  <teleport to="body">
    <div
      v-if="isVisible"
      :id="tooltipId"
      ref="floating"
      role="tooltip"
      class="wt-tooltip-new__floating typo-body-2"
      :style="floatingStyles"
    >
      <slot />
      <span
        ref="arrowElement"
        class="wt-tooltip-new__arrow"
        :style="arrowStyles"
      />
    </div>
  </teleport>
</template>

<script setup lang="ts">
/**
 * @author Polina Sukhorukova
 * A short, non-interactive hint, built to the design system's Tooltip rules:
 * shows under its trigger ~300 ms after the cursor enters it, hides at once
 * when the cursor leaves, on a click on the trigger, on Esc, on scroll and on
 * resize. Not shown on touch screens and not on keyboard focus. Lives next to
 * wt-tooltip until that one takes over this behaviour
 * [WS-194](https://webitel.atlassian.net/browse/WS-194)
 */
import {
	arrow,
	autoUpdate,
	flip,
	offset,
	type Placement,
	shift,
	useFloating,
} from '@floating-ui/vue';
import {
	computed,
	onBeforeUnmount,
	ref,
	toRef,
	useId,
	useTemplateRef,
	watch,
} from 'vue';

import { tooltipGroup } from './_internals/tooltipGroup';

const SHOW_DELAY_MS = 300;
/**
 * distance to the trigger, the tooltip.gutter token (0.5rem); the arrow sits
 * inside it. floating-ui takes it as a number, not from CSS
 */
const GUTTER = 8;
/** the least distance from the window edge after a shift */
const VIEWPORT_PADDING = 8;

// the root is a fragment (trigger + teleport): attrs go to the trigger
defineOptions({
	inheritAttrs: false,
});

const props = withDefaults(
	defineProps<{
		/** the side the tooltip opens on; flips when there is no room */
		placement?: Placement;
		/** a disabled tooltip never shows and hides if it is open */
		disabled?: boolean;
	}>(),
	{
		placement: 'bottom',
		disabled: false,
	},
);

const activator = useTemplateRef('activator');
const floating = useTemplateRef('floating');
const arrowElement = useTemplateRef('arrowElement');

const tooltipId = `wt-tooltip-new-${useId()}`;
const isVisible = ref(false);

let showTimer: ReturnType<typeof setTimeout> | undefined;

const { floatingStyles, middlewareData, placement } = useFloating(
	activator,
	floating,
	{
		placement: toRef(props, 'placement'),
		strategy: 'fixed',
		whileElementsMounted: autoUpdate,
		middleware: [
			offset(GUTTER),
			flip({
				padding: VIEWPORT_PADDING,
			}),
			shift({
				padding: VIEWPORT_PADDING,
			}),
			arrow({
				element: arrowElement,
			}),
		],
	},
);

const OPPOSITE_SIDE = {
	top: 'bottom',
	right: 'left',
	bottom: 'top',
	left: 'right',
} as const;

/** the arrow stays opposite the trigger's centre even after a shift */
const arrowStyles = computed(() => {
	const side = placement.value.split('-')[0] as keyof typeof OPPOSITE_SIDE;
	const { x, y } = middlewareData.value.arrow ?? {};

	return {
		left: x != null ? `${x}px` : '',
		top: y != null ? `${y}px` : '',
		[OPPOSITE_SIDE[side]]: 'calc(var(--wt-tooltip-new-arrow-size) / -2)',
	};
});

function clearShowTimer() {
	clearTimeout(showTimer);
	showTimer = undefined;
}

function onKeydown(event: KeyboardEvent) {
	if (event.key === 'Escape') hide();
}

function listenToDismiss() {
	document.addEventListener('keydown', onKeydown);
	window.addEventListener('scroll', hide, true);
	window.addEventListener('resize', hide);
}

function stopListeningToDismiss() {
	document.removeEventListener('keydown', onKeydown);
	window.removeEventListener('scroll', hide, true);
	window.removeEventListener('resize', hide);
}

function show() {
	clearShowTimer();
	if (props.disabled || isVisible.value) return;

	tooltipGroup.open(hide);
	isVisible.value = true;
	listenToDismiss();
}

function hide() {
	clearShowTimer();
	if (!isVisible.value) return;

	isVisible.value = false;
	tooltipGroup.close(hide);
	stopListeningToDismiss();
}

function onPointerEnter(event: PointerEvent) {
	if (event.pointerType === 'touch' || props.disabled) return;

	if (tooltipGroup.isWarm()) {
		show();
		return;
	}

	clearShowTimer();
	showTimer = setTimeout(show, SHOW_DELAY_MS);
}

watch(
	() => props.disabled,
	(disabled) => {
		if (disabled) hide();
	},
);

onBeforeUnmount(hide);

defineExpose({
	show,
	hide,
});
</script>

<style scoped>
.wt-tooltip-new {
  display: inline-block;
  max-width: 100%;
  vertical-align: middle;
}

.wt-tooltip-new__floating {
  /* as in PrimeVue's tooltip, the arrow is sized by the gutter it sits in */
  --wt-tooltip-new-arrow-size: var(--p-tooltip-gutter);

  z-index: 1100;
  box-shadow: var(--elevation-5);
  border-radius: var(--p-tooltip-border-radius);
  background: var(--p-tooltip-background);
  padding: var(--p-tooltip-padding);
  max-width: var(--p-tooltip-max-width);
  pointer-events: none;
  color: var(--p-tooltip-color);
  overflow-wrap: anywhere;
  white-space: normal;
}

.wt-tooltip-new__arrow {
  position: absolute;
  transform: rotate(45deg);
  background: inherit;
  width: var(--wt-tooltip-new-arrow-size);
  height: var(--wt-tooltip-new-arrow-size);
}
</style>
