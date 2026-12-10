<template>
  <div class="wt-display-chip-items">
    <p v-if="props.title">{{ title }}:</p>

    <slot v-if="!props.hideFirstItem" name="first-item">
      {{ displayText(firstItemName) }}
    </slot>

    <wt-tooltip v-if="props.trigger === 'hover'">
      <template #activator>
        <slot name="activator">
          <wt-chip
            v-if="displayList.length"
            :color="props.chipColor"
          >
            +{{ displayList.length }}
          </wt-chip>
        </slot>
      </template>

      <slot name="items" :items="displayList">
        <div
          v-for="({ name, id }) of displayList"
          :key="id"
        >
          {{ name }}
        </div>
      </slot>
    </wt-tooltip>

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
import { WtChip, WtPopover, WtTooltip } from '@webitel/ui-sdk/components';
import { ChipColor } from '@webitel/ui-sdk/enums';
import { computed } from 'vue';
import { displayText, EMPTY_SYMBOL } from '../../../utils';

interface ChipItem {
	id?: string;
	name?: string;
}

interface Props {
	hideFirstItem?: boolean;
	useEmptySymbol?: boolean;
	title?: string;
	items: ChipItem[];
	chipColor?: ChipColor;
	/**
	 * How the "+N" chip shows the list: `click` opens a popover, `hover` shows
	 * a tooltip and the chip is not clickable. In `hover` mode the `activator`
	 * slot gets no `toggle`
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
</script>

<style scoped>
.wt-display-chip-items {
  display: flex;
  align-items: start;
  gap: var(--spacing-xs);
}
</style>
