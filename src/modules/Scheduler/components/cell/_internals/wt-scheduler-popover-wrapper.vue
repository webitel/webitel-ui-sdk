<template>
  <!-- [Claude] What Shift popover and Absence popover share (Figma Popover): the width, the header with «day · subtitle» and the actions; the content is theirs. -->
  <div class="wt-scheduler-popover-wrapper">
    <div class="wt-scheduler-popover-wrapper__header">
      <div class="wt-scheduler-popover-wrapper__title">
        <span class="typo-subtitle-1">
          <slot name="title" />
        </span>
        <span class="wt-scheduler-popover-wrapper__subtitle typo-caption">
          {{ day }} · <slot name="subtitle" />
        </span>
      </div>
      <slot name="actions" />
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { formatDayLabel } from '../../../scripts/period';

const props = defineProps<{
	/** [Claude] The clicked cell's day, `YYYY-MM-DD`: the subtitle starts with it, `#subtitle` goes after it. */
	date: string;
}>();

const { locale } = useI18n();

/** [Claude] `'2026-10-06'` → `'Tue, Oct 6'`. */
const day = computed(() =>
	formatDayLabel(props.date, locale.value, {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
	}),
);
</script>

<style scoped>
.wt-scheduler-popover-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  width: var(--wt-scheduler-popover-width);
}

.wt-scheduler-popover-wrapper + .wt-scheduler-popover-wrapper {
  margin-top: var(--spacing-xs);
}

.wt-scheduler-popover-wrapper__header {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-2xs);
}

.wt-scheduler-popover-wrapper__title {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.wt-scheduler-popover-wrapper__subtitle {
  color: var(--wt-scheduler-popover-subtitle-color);
}
</style>
