<template>
  <div
    ref="wrapper"
    class="wt-popover-new"
  >
    <slot
      name="activator"
      v-bind="{ show, toggle, hide }"
    />

    <p-popover
      ref="innerPopover"
      v-bind="attrs"
      class="wt-popover-new__panel"
      :append-to="appendTo"
      :base-z-index="baseZIndex"
      :auto-z-index="autoZIndex"
      :close-on-escape="closeOnEscape"
    >
      <div class="wt-popover-new__content typo-body-2">
        <slot
          name="default"
          v-bind="{ hide, toggle }"
        />
      </div>
    </p-popover>
  </div>
</template>

<script setup lang="ts">
/**
 * @author Polina Sukhorukova
 * A panel opened by a click, built to the design system's Popover rules: it
 * stays PrimeVue's styled Popover (position, flip, arrow and 8 px gutter come
 * from PrimeVue and the popover tokens), with the width capped at 320 px and
 * body 2 text. Attributes (class, listeners such as `@show`/`@hide`) go to the
 * panel. Lives next to wt-popover until that one takes over this behaviour
 * [WS-194](https://webitel.atlassian.net/browse/WS-194)
 */
import { useAttrs, useTemplateRef } from 'vue';

import { usePopoverOverlayFix } from '../wt-popover/_internals/composables/usePopoverOverlayFix';

defineOptions({
	inheritAttrs: false,
});

const props = withDefaults(
	defineProps<{
		appendTo?: string;
		baseZIndex?: number;
		autoZIndex?: boolean;
		closeOnEscape?: boolean;
		/** a disabled popover does not open */
		disabled?: boolean;
	}>(),
	{
		appendTo: 'body',
		baseZIndex: 0,
		autoZIndex: true,
		closeOnEscape: true,
		disabled: false,
	},
);

const attrs = useAttrs();
const innerPopover = useTemplateRef('innerPopover');
const wrapper = useTemplateRef('wrapper');

usePopoverOverlayFix(innerPopover, wrapper);

/** `target` positions the panel; by default it is the clicked element */
function toggle(event?: Event, target?: HTMLElement | null) {
	if (props.disabled) return;

	innerPopover.value?.toggle(event, target ?? undefined);
}

function show(event?: Event, target?: HTMLElement | null) {
	if (props.disabled) return;

	innerPopover.value?.show(event, target ?? undefined);
}

function hide(event?: Event) {
	innerPopover.value?.hide(event);
}

defineExpose({
	toggle,
	show,
	hide,
});
</script>

<style>
.p-popover.wt-popover-new__panel {
  /* the popover.maxWidth token is 500px and still applies to wt-popover */
  --wt-popover-new-max-width: 320px;

  box-shadow: var(--elevation-5);
  max-width: var(--wt-popover-new-max-width);
}
</style>
