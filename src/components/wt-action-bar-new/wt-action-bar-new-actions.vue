<template>
  <!-- [Claude] defer: the bar may mount in the same tick, after this tab -->
  <Teleport
    v-if="target"
    :to="target"
    defer
  >
    <slot />
  </Teleport>
</template>

<script setup lang="ts">
/**
 * [Claude] Puts a tab's actions into the nearest `wt-action-bar-new` (via the page's
 * `provideActionBarNew`). Write actions as a usual template: `wt-icon-action`,
 * `wt-upload-file-icon-btn`, `wt-table-column-select`, any custom component.
 * Order is set by the bar (old `wt-action-bar` order), not by the template.
 * Actions disappear with the tab: Teleport content unmounts together with it.
 */
import { computed } from 'vue';

import { useActionBarNewContext } from './actionBarNewContext';

const context = useActionBarNewContext();

const target = computed(() => context?.target.value ?? null);
</script>
