<template>
  <div
    :class="`wt-scheduler-absence-cell--${modifier}`"
    class="wt-scheduler-absence-cell"
  >
    <span class="wt-scheduler-absence-cell__label typo-caption-bold">
      {{ t(`objects.absenceType.${absence}`) }}
    </span>
  </div>
</template>

<script setup lang="ts">
import type { WfmAbsenceType } from '@webitel/api-services/gen/models';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps<{
	absence: WfmAbsenceType;
}>();

const { t } = useI18n();

/** [Claude] `ABSENCE_TYPE_SICKDAY` → `sickday`: the end of the class `wt-scheduler-absence-cell--sickday`. */
const modifier = computed(() =>
	props.absence.replace('ABSENCE_TYPE_', '').toLowerCase(),
);
</script>

<style scoped>
.wt-scheduler-absence-cell {
  display: flex;
  flex: 1;
  align-items: flex-start;
  min-width: 0;
  padding: var(--wt-scheduler-cell-absence-padding-y) var(--wt-scheduler-cell-absence-padding-x);
  /* [Claude] Figma «Hatch»: 1px lines at 45° with a 9px horizontal step; the gradient counts the step across the line, so 9px / √2. */
  background:
    repeating-linear-gradient(
      135deg,
      var(--wt-scheduler-absence-cell-hatch-color) 0 1px,
      transparent 1px calc(9px / sqrt(2))
    ),
    var(--wt-scheduler-absence-cell-background-color);
}

.wt-scheduler-absence-cell__label {
  flex: 1;
  min-width: 0;
  padding: var(--wt-scheduler-cell-absence-label-padding-y) var(--wt-scheduler-cell-absence-label-padding-x);
  border-radius: var(--wt-scheduler-cell-absence-label-border-radius);
  background: var(--wt-scheduler-absence-cell-background-color);
  color: var(--wt-scheduler-absence-cell-text-color);
}

.wt-scheduler-absence-cell--vacation {
  --wt-scheduler-absence-cell-background-color: var(--wt-scheduler-cell-vacation-background-color);
  --wt-scheduler-absence-cell-hatch-color: var(--wt-scheduler-cell-vacation-hatch-color);
  --wt-scheduler-absence-cell-text-color: var(--wt-scheduler-cell-vacation-text-color);
}

.wt-scheduler-absence-cell--sickday {
  --wt-scheduler-absence-cell-background-color: var(--wt-scheduler-cell-sickday-background-color);
  --wt-scheduler-absence-cell-hatch-color: var(--wt-scheduler-cell-sickday-hatch-color);
  --wt-scheduler-absence-cell-text-color: var(--wt-scheduler-cell-sickday-text-color);
}

.wt-scheduler-absence-cell--dayoff {
  --wt-scheduler-absence-cell-background-color: var(--wt-scheduler-cell-dayoff-background-color);
  --wt-scheduler-absence-cell-hatch-color: var(--wt-scheduler-cell-dayoff-hatch-color);
  --wt-scheduler-absence-cell-text-color: var(--wt-scheduler-cell-dayoff-text-color);
}
</style>
