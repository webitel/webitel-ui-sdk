<template>
  <div class="wt-display-chip-items-new">
    <slot name="prefix" />

    <wt-tooltip-new
      v-if="value"
      class="wt-display-chip-items-new__value"
    >
      <template #activator>
        <span class="wt-display-chip-items-new__value-text">{{ value }}</span>
      </template>
      {{ value }}
    </wt-tooltip-new>

    <span
      v-if="items.length"
      class="wt-display-chip-items-new__more"
    >
      <wt-context-menu-new
        v-if="actionable"
        :options="menuOptions"
        :icon="optionIcon"
        :icon-color="optionIconColor"
        @click="selectOption"
        @show="isMenuOpen = true"
        @hide="isMenuOpen = false"
      >
        <template #activator="{ toggle }">
          <wt-tooltip-new :disabled="isMenuOpen">
            <template #activator>
              <wt-chip
                class="wt-display-chip-items-new__chip wt-display-chip-items-new__chip--clickable"
                :color="chipColor"
                @click="toggle"
              >
                {{ chipLabel }}
              </wt-chip>
            </template>
            {{ t('webitelUI.displayChipItems.moreCount', { count: items.length }) }}
          </wt-tooltip-new>
        </template>
      </wt-context-menu-new>

      <wt-tooltip-new v-else>
        <template #activator>
          <wt-chip
            class="wt-display-chip-items-new__chip"
            :color="chipColor"
          >
            {{ chipLabel }}
          </wt-chip>
        </template>
        <div
          v-for="(item, index) of listedItems"
          :key="item.id ?? index"
        >
          {{ item.name }}
        </div>
        <div v-if="unlistedCount">
          {{ t('webitelUI.displayChipItems.moreCount', { count: unlistedCount }) }}
        </div>
      </wt-tooltip-new>
    </span>
  </div>
</template>

<script setup lang="ts" generic="T extends WtDisplayChipItemsNewItem">
/**
 * @author Polina Sukhorukova
 * A value with a "+N" counter of the values hidden behind it, built to the
 * design system's Chip, Tooltip and Context Menu rules:
 * - the value is cut to one line with an ellipsis, and hovering it always
 *   shows the full value; the component draws the value itself, so the rule
 *   holds whatever the caller puts before it (the `prefix` slot);
 * - the chip counts the hidden values, up to "+99";
 * - when there is an action on the values (`actionable`), hovering the chip
 *   shows "+ N more" and a click opens a menu of the hidden values only;
 * - otherwise hovering the chip lists the hidden values, five lines at most,
 *   and a click does nothing.
 * The caller decides which value is shown and passes only the hidden ones. It
 * is generic over the hidden value type, so `select` gives back the caller's
 * own value, extra fields included. Lives next to wt-display-chip-items until
 * that one takes over this behaviour
 * [WS-194](https://webitel.atlassian.net/browse/WS-194)
 */
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { ChipColor, IconColor } from '../../../enums';
import WtChip from '../../wt-chip/wt-chip.vue';
import WtContextMenuNew from '../../wt-context-menu-new/wt-context-menu-new.vue';
import WtTooltipNew from '../../wt-tooltip-new/wt-tooltip-new.vue';
import type { WtDisplayChipItemsNewItem } from './types/WtDisplayChipItemsNew';

/** the chip never shows more than "+99" */
const MAX_CHIP_COUNT = 99;
/** a tooltip lists at most five lines, the last one "+ N more" */
const MAX_TOOLTIP_LINES = 5;

const props = withDefaults(
	defineProps<{
		/** the value shown in full width; hovering it shows it whole */
		value?: string;
		/** the hidden values only, the shown one excluded */
		items?: T[];
		/** there is an action on the values: the chip opens a menu */
		actionable?: boolean;
		chipColor?: ChipColor;
		/** the same icon before every menu option */
		optionIcon?: string;
		optionIconColor?: IconColor;
	}>(),
	{
		value: '',
		items: () => [],
		actionable: false,
		chipColor: ChipColor.SECONDARY,
		optionIcon: '',
		optionIconColor: IconColor.DEFAULT,
	},
);

const emit = defineEmits<{
	/** a hidden value was picked in the menu */
	select: [
		item: T,
	];
}>();

const { t } = useI18n();

const isMenuOpen = ref(false);

const chipLabel = computed(
	() => `+${Math.min(props.items.length, MAX_CHIP_COUNT)}`,
);

const menuOptions = computed(() =>
	props.items.map((item) => ({
		text: item.name,
		disabled: item.disabled,
		item,
	})),
);

const listedItems = computed(() =>
	props.items.length > MAX_TOOLTIP_LINES
		? props.items.slice(0, MAX_TOOLTIP_LINES - 1)
		: props.items,
);

const unlistedCount = computed(
	() => props.items.length - listedItems.value.length,
);

function selectOption({
	option,
}: {
	option: (typeof menuOptions.value)[number];
}) {
	emit('select', option.item);
}
</script>

<style scoped>
.wt-display-chip-items-new {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  min-width: 0;
}

.wt-display-chip-items-new > :deep(*) {
  flex-shrink: 0;
}

/* wt-tooltip-new renders a fragment, so its root does not get this scope */
.wt-display-chip-items-new > :deep(.wt-display-chip-items-new__value) {
  flex-shrink: 1;
  min-width: 0;
}

.wt-display-chip-items-new__value-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wt-display-chip-items-new__more {
  display: inline-flex;
  line-height: 0;
}

.wt-display-chip-items-new__chip--clickable {
  cursor: pointer;
}
</style>
