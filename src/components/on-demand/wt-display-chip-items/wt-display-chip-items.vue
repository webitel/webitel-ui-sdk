<template>
  <div class="wt-display-chip-items">
    <p v-if="props.title">{{ title }}:</p>

    <slot v-if="!props.hideFirstItem" name="first-item">
      {{ displayText(firstItemName) }}
    </slot>

    <div
      v-if="props.trigger === 'hover'"
      v-tooltip="hiddenNames"
    >
      <slot name="activator">
        <wt-chip
          v-if="displayList.length"
          :color="props.chipColor"
        >
          +{{ displayList.length }}
        </wt-chip>
      </slot>
    </div>

    <wt-popover v-else>
      <template #activator="{ toggle }">
        <slot name="activator" :toggle="toggle">
          <div v-if="displayList.length" @click="toggle">
            <wt-chip :color="props.chipColor">
              +{{ displayList.length }}
            </wt-chip>
          </div>
        </slot>
      </template>

      <template #default>
        <slot name="items" :items="displayList">
          <div
            v-for="({ name, id }) of displayList"
            :key="id"
          >
            {{ name }}
          </div>
        </slot>
      </template>
    </wt-popover>
  </div>
</template>

<script setup lang="ts">
import { ChipColor } from '@webitel/ui-sdk/enums';
import { computed } from 'vue';
import vTooltip from '../../../directives/tooltip/tooltip';
import { displayText, EMPTY_SYMBOL } from '../../../utils';
import WtChip from '../../wt-chip/wt-chip.vue';
import WtPopover from '../../wt-popover/wt-popover.vue';

interface ChipItem {
	id?: string;
	name?: string;
}

interface Props {
	/** [Claude] puts every item behind the "+N" chip, with no first item shown as text */
	hideFirstItem?: boolean;
	useEmptySymbol?: boolean;
	/** [Claude] shown before the items as `Title:` */
	title?: string;
	/** [Claude] `{ id, name }` objects; the first one is shown as text, the rest behind the chip */
	items: ChipItem[];
	/** [Claude] color of the "+N" chip */
	chipColor?: ChipColor;
	/**
	 * How the "+N" chip shows the list: `click` opens a popover, `hover` shows
	 * a tooltip and the chip is not clickable. In `hover` mode the `activator`
	 * slot gets no `toggle`, and the tooltip lists the item names as plain text,
	 * one per line (the `items` slot is used by `click` mode only)
	 */
	trigger?: 'click' | 'hover';
}

const props = withDefaults(defineProps<Props>(), {
	chipColor: ChipColor.MAIN,
	trigger: 'click',
});

const firstItemName = computed(() => {
	if (!props.items?.length) return props.useEmptySymbol ? EMPTY_SYMBOL : '';

	return props.items[0]?.name;
});

const displayList = computed(() => {
	if (!props.items?.length) return [];

	return !props.hideFirstItem ? props.items.slice(1) : props.items;
});

const hiddenNames = computed(() =>
	displayList.value.map(({ name }) => name).join('\n'),
);
</script>

<style scoped>
.wt-display-chip-items {
  display: flex;
  align-items: start;
  gap: var(--spacing-xs);
}
</style>
