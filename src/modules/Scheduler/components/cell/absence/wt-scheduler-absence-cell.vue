<template>
  <div class="wt-scheduler-absence-cell">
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

/** [Claude] The type's colors in `_colors.css`, named as in the protos: `ABSENCE_TYPE_SICKDAY` → `--wt-scheduler-cell-sickday`. */
const colorVariable = computed(
	() =>
		`--wt-scheduler-cell-${props.absence.replace('ABSENCE_TYPE_', '').toLowerCase()}`,
);

const background = computed(() => `var(${colorVariable.value}-background-color)`);
const hatch = computed(() => `var(${colorVariable.value}-hatch-color)`);
const text = computed(() => `var(${colorVariable.value}-text-color)`);
</script>

<style>
.wt-scheduler-absence-cell {
  display: flex;
  flex: 1;
  align-items: flex-start;
  min-width: 0;
  padding: var(--spacing-2xs);
  /* [Claude] Figma Hatch: 1px lines at 45°, 9px apart along a row. */
  background:
    repeating-linear-gradient(
      135deg,
      v-bind(hatch) 0 1px,
      transparent 1px 6.36px
    ),
    v-bind(background);
}

/* [Claude] The pill has the absence's color, so the hatch stays out of the label. Full width; a word that does not fit breaks onto the next line, as in Figma. */
.wt-scheduler-absence-cell__label {
  flex: 1;
  min-width: 0;
  padding: var(--spacing-2xs);
  border-radius: var(--border-radius);
  background: v-bind(background);
  color: v-bind(text);
}
</style>
