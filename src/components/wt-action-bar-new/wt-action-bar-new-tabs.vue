<template>
  <div
    ref="root"
    :style="{ minWidth: `${minWidth}px` }"
    class="wt-action-bar-new-tabs"
  >
    <wt-tabs
      :current="current"
      :size="ComponentSize.SM"
      :tabs="visibleTabs"
      class="wt-action-bar-new-tabs__tabs"
      @change="emit('change', $event)"
    />

    <wt-context-menu
      v-if="hiddenTabs.length"
      :options="hiddenTabsMenuOptions"
      @click="({ option }) => emit('change', option.tab)"
    >
      <template #activator="{ toggle }">
        <button
          :aria-label="t('webitelUI.actionBarNew.moreTabs', { count: hiddenTabs.length })"
          aria-haspopup="menu"
          class="wt-action-bar-new-tabs__more"
          type="button"
          @click="toggle"
        >
          <wt-chip :color="ChipColor.MAIN">
            +{{ hiddenTabs.length }}
          </wt-chip>
        </button>
      </template>
    </wt-context-menu>

    <!-- [Claude] hidden copy of all tabs + chip: natural widths for the layout math -->
    <div
      ref="measurer"
      aria-hidden="true"
      class="wt-action-bar-new-tabs__measurer"
    >
      <wt-tabs
        :size="ComponentSize.SM"
        :tabs="tabs"
      />
      <wt-chip
        :color="ChipColor.MAIN"
        data-measure="chip"
      >
        +{{ Math.max(tabs.length - 1, 1) }}
      </wt-chip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core';
import {
	computed,
	onMounted,
	ref,
	shallowRef,
	useTemplateRef,
	watch,
} from 'vue';
import { useI18n } from 'vue-i18n';

import { ChipColor, ComponentSize } from '../../enums';
import WtChip from '../wt-chip/wt-chip.vue';
import WtContextMenu from '../wt-context-menu/wt-context-menu.vue';
import WtTabs from '../wt-tabs/wt-tabs.vue';
import {
	type ActionBarNewTab,
	fitTabs,
	getTabsMinWidth,
	type TabsFit,
} from './tabsFit';

defineOptions({
	name: 'WtActionBarNewTabs',
});

const props = withDefaults(
	defineProps<{
		tabs?: ActionBarNewTab[];
		current?: ActionBarNewTab;
	}>(),
	{
		tabs: () => [],
		current: () => ({}) as ActionBarNewTab,
	},
);

const emit = defineEmits<{
	change: [
		tab: ActionBarNewTab,
	];
}>();

const { t } = useI18n();

const root = useTemplateRef<HTMLElement>('root');
const measurer = useTemplateRef<HTMLElement>('measurer');

const activeIndex = computed(() =>
	props.tabs.findIndex((tab) => tab.value === props.current?.value),
);

const widthOf = (el: Element): number => el.getBoundingClientRect().width;
const columnGap = (el: Element | null): number =>
	el ? Number.parseFloat(getComputedStyle(el).columnGap) || 0 : 0;

// [Claude] active tab + chip (bound to root style): below it the bar's flex-wrap moves actions to the next row
const minWidth = ref(0);

const fit = shallowRef<TabsFit>({
	visible: props.tabs.map((_, index) => index),
	hidden: [],
});

const measure = () => {
	const rootEl = root.value;
	const measurerEl = measurer.value;
	if (!rootEl || !measurerEl) return;

	const tabsEl = measurerEl.querySelector('.wt-tabs');
	const chipEl = measurerEl.querySelector('[data-measure="chip"]');
	const input = {
		tabWidths: Array.from(measurerEl.querySelectorAll('.wt-tab')).map(widthOf),
		tabGap: columnGap(tabsEl),
		chipWidth: chipEl ? widthOf(chipEl) : 0,
		activeIndex: activeIndex.value,
	};

	minWidth.value = getTabsMinWidth(input);

	const next = fitTabs(widthOf(rootEl), input);
	// [Claude] skip no-op updates to avoid extra renders
	if (
		next.visible.join() !== fit.value.visible.join() ||
		next.hidden.join() !== fit.value.hidden.join()
	) {
		fit.value = next;
	}
};

// [Claude] root: width given by the bar; measurer: tabs / fonts changed
useResizeObserver(
	() => [
		root.value,
		measurer.value,
	],
	measure,
);
onMounted(measure);

watch(
	() => [
		props.tabs,
		activeIndex.value,
	],
	measure,
	{
		flush: 'post',
	},
);

// [Claude] indices may be stale for one tick after tabs change → filter out missing ones
const visibleTabs = computed(() =>
	fit.value.visible.map((index) => props.tabs[index]).filter(Boolean),
);
const hiddenTabs = computed(() =>
	fit.value.hidden.map((index) => props.tabs[index]).filter(Boolean),
);
const hiddenTabsMenuOptions = computed(() =>
	hiddenTabs.value.map((tab) => ({
		text: tab.text,
		disabled: tab.disabled,
		tab,
	})),
);
</script>

<style scoped>
.wt-action-bar-new-tabs {
  display: flex;
  position: relative;
  /* [Claude] basis 0: flex line breaking counts only min-width (set from script), not the tabs content */
  flex: 1 1 0;
  flex-wrap: nowrap;
  align-items: center;
  gap: var(--tab-gap);
  overflow: hidden;
}

.wt-action-bar-new-tabs__more {
  cursor: pointer;
  border: none;
  background: transparent;
  padding: 0;
  line-height: 0;
}

.wt-action-bar-new-tabs__measurer {
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  gap: var(--tab-gap);
  width: max-content;
  height: 0;
  overflow: hidden;
  white-space: nowrap;
  pointer-events: none;
}
</style>
