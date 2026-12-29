<template>
  <div ref="wrapper">
    <slot name="activator" v-bind="{ show, toggle, hide }" />

    <p-popover
      ref="innerPopover"
      v-bind="attrs"
      :class="{ 'wt-popover--no-animation': disableAnimation }"
      :append-to="appendTo"
      :base-z-index="baseZIndex"
      :auto-z-index="autoZIndex"
      :breakpoints="breakpoints ?? undefined"
      :dt="dt"
      :pt="pt ?? undefined"
      :pt-options="ptOptions ?? undefined"
      :close-on-escape="closeOnEscape"
      :unstyled="unstyled"
      v-on="attrs"
    >
      <slot name="default" v-bind="{ hide, toggle }" />
    </p-popover>
  </div>
</template>

<script setup lang="ts">
import type { PopoverEmitsOptions, PopoverProps } from 'primevue';
import PPopover from 'primevue/popover';
import { useAttrs, useTemplateRef } from 'vue';
import { usePopoverOverlayFix } from './_internals/composables/usePopoverOverlayFix';

/** `breakpoints`/`pt`/`ptOptions` are re-declared so the `null` defaults below stay assignable */
interface Props extends Omit<PopoverProps, 'breakpoints' | 'pt' | 'ptOptions'> {
	disabled?: boolean;
	/** PrimeVue positions the arrow when the open animation starts, so it can end up misplaced */
	disableAnimation?: boolean;
	breakpoints?: PopoverProps['breakpoints'] | null;
	pt?: PopoverProps['pt'] | null;
	ptOptions?: PopoverProps['ptOptions'] | null;
}

const attrs = useAttrs();
const innerPopover = useTemplateRef('innerPopover');
const wrapper = useTemplateRef('wrapper');
const props = withDefaults(defineProps<Props>(), {
	appendTo: 'body',
	baseZIndex: 0,
	autoZIndex: true,
	breakpoints: null,
	dt: null,
	pt: null,
	ptOptions: null,
	closeOnEscape: true,
	unstyled: false,
	disabled: false,
	disableAnimation: false,
});
defineEmits<PopoverEmitsOptions>();

usePopoverOverlayFix(innerPopover, wrapper);

const toggle = (event?: Event, target?: HTMLElement | null | undefined) => {
	if (props.disabled) return;

	// [Claude] PrimeVue reads `event.currentTarget`, so callers pass the triggering event; the optional type is kept for them.
	innerPopover.value?.toggle(event as Event, target ?? undefined);
};

const show = (event?: Event, target?: HTMLElement | null | undefined) => {
	if (props.disabled) return;
	// Opens the popover.
	// `target` is the element the popover will be positioned relative to.
	// If not provided, the popover will be positioned relative to the `activator` slot element by default.
	//https://webitel.atlassian.net/browse/WTEL-7349
	innerPopover.value?.show(event as Event, target ?? undefined);
};

const hide = (_event?: Event) => {
	// [Claude] PrimeVue's hide() takes no arguments.
	innerPopover.value?.hide();
};

// Expose useful Popover methods
defineExpose({
	toggle,
	show,
	hide,
});
</script>

<style>
.p-popover {
  box-shadow: var(--elevation-5);
}
</style>
