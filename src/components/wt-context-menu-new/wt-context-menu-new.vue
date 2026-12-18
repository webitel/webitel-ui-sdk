<template>
  <div class="wt-context-menu-new">
    <wt-popover-new
      class="wt-context-menu-new__panel"
      :disabled="disabled"
      @show="emit('show')"
      @hide="emit('hide')"
    >
      <template #activator="{ toggle, show, hide }">
        <slot
          name="activator"
          v-bind="{ toggle, show, hide }"
        />
      </template>

      <template #default="{ hide }">
        <ul class="wt-context-menu-new__menu">
          <li
            v-for="(option, index) of options"
            :key="index"
          >
            <button
              type="button"
              class="wt-context-menu-new__option"
              :class="{ 'wt-context-menu-new__option--disabled': option.disabled }"
              :disabled="option.disabled"
              @click="selectOption({ option, index, hide })"
            >
              <slot
                name="option-prefix"
                v-bind="option"
              >
                <wt-icon
                  v-if="icon"
                  :icon="icon"
                  :color="option.disabled ? IconColor.DISABLED : iconColor"
                  :size="ComponentSize.SM"
                />
              </slot>
              <span class="wt-context-menu-new__option-text">{{ option.text }}</span>
            </button>
          </li>
        </ul>
      </template>
    </wt-popover-new>
  </div>
</template>

<script setup lang="ts" generic="T extends WtContextMenuNewOption">
/**
 * @author Polina Sukhorukova
 * A list of actions or values opened by a click, built to the design system's
 * Context Menu rules: it sits on wt-popover-new (so it is placed the way
 * PrimeVue places a popover, 8 px from the trigger), has no arrow, is as wide
 * as its content up to 320 px, keeps each option on one line with an
 * ellipsis, and shows an unavailable action as a disabled option rather than
 * dropping it. A class passed to it stays on its own root, around the
 * activator, as with wt-context-menu. Lives next to wt-context-menu until that
 * one takes over this behaviour. The menu always draws an option's text
 * itself, so the one-line rule holds whatever the caller puts before it: the
 * `option-prefix` slot (an icon by default) is the only part a caller replaces.
 * It is generic over the option type, so extra fields of an option reach the
 * `option-prefix` slot and the `click` event typed
 * [WS-194](https://webitel.atlassian.net/browse/WS-194)
 */
import { ComponentSize, IconColor } from '../../enums';
/*
 * wt-icon is the globally registered one, not imported: an app adds its own
 * icons to the registered (built) copy, which an imported src copy cannot see
 */
import WtPopoverNew from '../wt-popover-new/wt-popover-new.vue';
import type { WtContextMenuNewOption } from './types/WtContextMenuNew';

withDefaults(
	defineProps<{
		options: T[];
		/** a disabled menu does not open */
		disabled?: boolean;
		/** the same icon before every option's text */
		icon?: string;
		iconColor?: IconColor;
	}>(),
	{
		disabled: false,
		icon: '',
		iconColor: IconColor.DEFAULT,
	},
);

const emit = defineEmits<{
	click: [
		payload: {
			option: T;
			index: number;
		},
	];
	show: [];
	hide: [];
}>();

function selectOption({
	option,
	index,
	hide,
}: {
	option: T;
	index: number;
	hide: () => void;
}) {
	if (option.disabled) return;

	emit('click', {
		option,
		index,
	});
	hide();
}
</script>

<style>
.p-popover.wt-context-menu-new__panel {
  background: var(--wt-context-menu-background-color);
  overflow: hidden;
}

/* a context menu has no arrow */
.p-popover.wt-context-menu-new__panel::before,
.p-popover.wt-context-menu-new__panel::after {
  display: none;
}

.p-popover.wt-context-menu-new__panel .p-popover-content {
  padding: 0;
}
</style>

<style scoped>
.wt-context-menu-new {
  line-height: 0;
}

.wt-context-menu-new__menu {
  margin: 0;
  padding: 0;
  list-style: none;
}

.wt-context-menu-new__option {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  transition: var(--transition);
  cursor: pointer;
  border: none;
  background: transparent;
  padding: var(--wt-context-menu-option-padding);
  width: 100%;
  min-width: 0;
  /* the popover text token: the menu is a popover, and it matches the design's
     option text in both themes, unlike the old menu's text token */
  color: var(--p-overlay-popover-color);
  font: inherit;
  text-align: start;
}

.wt-context-menu-new__option:not(:disabled):hover {
  background-color: var(--wt-context-menu-option-background-hover-color);
}

.wt-context-menu-new__option--disabled {
  cursor: default;
  background-color: var(--wt-context-menu-option-background-disabled-color);
  color: var(--wt-context-menu-option-text-disabled-color);
}

.wt-context-menu-new__option-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wt-icon {
  flex-shrink: 0;
}
</style>
