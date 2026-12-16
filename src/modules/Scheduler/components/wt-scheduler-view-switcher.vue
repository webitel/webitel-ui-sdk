<template>
  <div class="wt-scheduler-view-switcher">
    <span class="typo-body-1-bold">{{ t(`webitelUI.scheduler.view.${view}`) }}</span>
    <wt-icon-btn
      :disabled="!prev"
      icon="arrow-left"
      @click="view = prev"
    />
    <wt-icon-btn
      :disabled="!next"
      icon="arrow-right"
      @click="view = next"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { SchedulerView } from '../enums/SchedulerView';

const props = defineProps<{
	/** [Claude] The views to go through, in order: not every page has all of them. */
	views: SchedulerView[];
}>();

const view = defineModel<SchedulerView>({
	required: true,
});

const { t } = useI18n();

const currentIndex = computed(() => props.views.indexOf(view.value));

// [Claude] Undefined at the ends of the list: the arrow there is disabled.
const prev = computed(() => props.views[currentIndex.value - 1]);
const next = computed(() => props.views[currentIndex.value + 1]);
</script>

<style scoped>
.wt-scheduler-view-switcher {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}
</style>
