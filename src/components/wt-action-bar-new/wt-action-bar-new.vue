<template>
  <div class="wt-action-bar-new">
    <!-- [Claude] start zone is tabs OR title, never both (DS Action bar: layout-toolbar vs table) -->
    <wt-action-bar-new-tabs
      v-if="tabs?.length"
      :current="current"
      :tabs="tabs"
      @change="emit('change', $event)"
    />
    <h3
      v-else-if="title"
      class="wt-action-bar-new__title typo-heading-4"
    >
      {{ title }}
    </h3>

    <!-- [Claude] tabs teleport their actions here (<wt-action-bar-new-actions>); order is set by the bar -->
    <div
      ref="actionsBlock"
      class="wt-action-bar-new__actions"
    >
      <!-- @slot actions of a component that renders the bar itself (e.g. a table) -->
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue';

import { useActionBarNewContext } from './actionBarNewContext';
import type { ActionBarNewTab } from './tabsFit';
import { useActionBarNewOrder } from './useActionBarNewOrder';
import WtActionBarNewTabs from './wt-action-bar-new-tabs.vue';

defineProps<{
	/** [Claude] tabs of the layout (shape of `wt-tabs` tabs); when given, `title` is ignored */
	tabs?: ActionBarNewTab[];
	current?: ActionBarNewTab;
	/** [Claude] title when there are no tabs, e.g. a table name */
	title?: string;
}>();

const emit = defineEmits<{
	change: [
		tab: ActionBarNewTab,
	];
}>();

const actionsBlock = useTemplateRef<HTMLElement>('actionsBlock');

// [Claude] actions order by tableActionsOrder (old wt-action-bar), whatever the template order is
useActionBarNewOrder(actionsBlock);

// [Claude] page context (provideActionBarNew): tabs teleport into our actions block
const context = useActionBarNewContext();
onMounted(() => context?.setTarget(actionsBlock.value));
onBeforeUnmount(() => context?.setTarget(null));
</script>

<style scoped>
/* [Claude] adaptivity is plain flex-wrap: tabs have min-width (active tab + chip), title does not shrink;
   when it does not fit next to the actions, the actions go to the next row (stage 3) */
.wt-action-bar-new {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wt-action-bar-new-gap);
  border-radius: var(--wt-action-bar-new-border-radius);
  background: var(--wt-action-bar-new-background);
  padding: var(--wt-action-bar-new-padding-y) var(--wt-action-bar-new-padding-x);
  min-height: var(--wt-action-bar-new-row-height);
}

.wt-action-bar-new__title {
  flex: 0 0 auto;
  margin: 0;
  white-space: nowrap;
}

/* [Claude] stage 4: on its own row, actions shrink to the row and wrap inside */
.wt-action-bar-new__actions {
  display: flex;
  flex: 0 1 auto;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: var(--wt-action-bar-new-gap);
  margin-left: auto;
  min-height: var(--wt-action-bar-new-row-height);
}
</style>
