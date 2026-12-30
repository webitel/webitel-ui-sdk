<template>
  <!-- [Claude] Figma Shift popover: the content of the popover, `wt-scheduler` opens it on a shift. -->
  <wt-scheduler-popover-wrapper :date="date">
    <template #title>
      {{ t('webitelUI.scheduler.shift') }}
    </template>
    <template #subtitle>
      {{ t('webitelUI.scheduler.shift') }} {{ time }}
    </template>
    <template #actions>
      <wt-icon-action
        :action="IconAction.EDIT"
        :size="ComponentSize.SM"
        @click="emit('edit')"
      />
      <wt-icon-action
        :action="IconAction.DELETE"
        :size="ComponentSize.SM"
        @click="emit('delete')"
      />
    </template>

    <div class="wt-scheduler-shift-popover__pauses">
      <wt-scheduler-pause-chip
        v-for="pause of shift.pauses"
        :key="pause.id"
        :pause="pause"
        :size="ComponentSize.LG"
      />
      <span
        v-if="!shift.pauses?.length"
        class="wt-scheduler-shift-popover__empty typo-caption-bold"
      >{{ t('webitelUI.scheduler.emptyPauses') }}</span>
    </div>
  </wt-scheduler-popover-wrapper>
</template>

<script setup lang="ts">
import type { WfmAgentScheduleShift } from '@webitel/api-services/gen/models';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import WtIconAction from '../../../../../components/wt-icon-action/wt-icon-action.vue';
import { ComponentSize, IconAction } from '../../../../../enums';
import { useSchedulerTimeZone } from '../../../composables/useSchedulerTimeZone';
import { formatTimeRange } from '../../../scripts/period';
import WtSchedulerPopoverWrapper from '../_internals/wt-scheduler-popover-wrapper.vue';
import WtSchedulerPauseChip from './_internals/wt-scheduler-pause-chip.vue';

const props = defineProps<{
	/** [Claude] The clicked cell's day, `YYYY-MM-DD`. */
	date: string;
	shift: WfmAgentScheduleShift;
}>();

/** [Claude] The pencil (the shift modal) and the bin (delete the shift with its pauses); the page does the rest. */
const emit = defineEmits<{
	edit: [];
	delete: [];
}>();

const { t } = useI18n();

const timeZone = useSchedulerTimeZone();

const time = computed(() => formatTimeRange(props.shift, timeZone.value));
</script>

<style scoped>
.wt-scheduler-shift-popover__pauses {
  display: flex;
  overflow-y: auto;
  flex-direction: column;
  gap: var(--spacing-2xs);
  max-height: var(--wt-scheduler-popover-pauses-max-height);
}

.wt-scheduler-shift-popover__empty {
  padding: var(--wt-scheduler-pause-chip-padding-y) var(--wt-scheduler-pause-chip-padding-x);
  border-radius: var(--wt-scheduler-pause-chip-border-radius);
  background: var(--wt-scheduler-pause-chip-more-background-color);
  color: var(--wt-scheduler-pause-chip-time-color);
}
</style>
