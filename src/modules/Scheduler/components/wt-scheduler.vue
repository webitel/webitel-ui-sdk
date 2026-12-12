<template>
  <div class="wt-scheduler">
    <!-- [Claude] Day and Month views come later as their own components next to the week one. -->
    <wt-scheduler-week-view
      v-if="view === SchedulerView.Week"
      v-model:date="date"
      :agents="agents"
    >
      <template
        v-for="(_, name) in $slots"
        #[name]="scope"
      >
        <slot
          :name="name"
          v-bind="scope"
        />
      </template>
    </wt-scheduler-week-view>
  </div>
</template>

<script setup lang="ts">
import { SchedulerView } from '../enums/SchedulerView';
import type { SchedulerProps } from '../types/Scheduler';
import WtSchedulerWeekView from './views/wt-scheduler-week-view.vue';

withDefaults(defineProps<SchedulerProps>(), {
	view: SchedulerView.Week,
});

/** [Claude] Any day of the shown period, `YYYY-MM-DD`. */
const date = defineModel<string>('date', {
	required: true,
});
</script>

<style scoped>
.wt-scheduler {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}
</style>
