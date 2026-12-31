<template>
  <article class="audit-form-question-yes">
    <div
      v-if="mode === 'write'"
      class="audit-form-question-yes-write"
    >
      <wt-textarea
        class="audit-form-question-yes-write__description"
        :label="t('vocabulary.description')"
        :model-value="questionModel.description"
        :disabled="readonly"
        :submit-on-enter="false"
        autoresize
        @update:model-value="updateQuestion({ path: 'description', value: $event })"
      />
      <wt-checkbox
        class="audit-form-question-yes-write__require-comment"
        :label="t('webitelUI.auditForm.requireComment.label')"
        :selected="questionModel.requireComment || false"
        :disabled="readonly || questionModel.criticalViolation"
        v-tooltip.bottom="criticalViolationHint"
        @update:selected="updateQuestion({ path: 'requireComment', value: $event })"
      />
    </div>
    <div
      v-else-if="mode === 'read'"
      class="audit-form-question-yes-read"
    >
      <template v-if="questionModel.allowNa">
        <wt-radio
          :label="t('vocabulary.yes')"
          :selected="selectedScore"
          :value="1"
          @update:selected="toggleYes(true)"
        />
        <wt-radio
          :label="t('webitelUI.auditForm.allowNa.label')"
          :selected="isNa"
          :value="true"
          @update:selected="updateAnswer({ na: true })"
        />
      </template>
      <wt-checkbox
        v-else
        :label="t('vocabulary.yes')"
        :selected="isYes"
        @update:selected="toggleYes"
      />
    </div>
  </article>
</template>

<script lang="ts" setup>
import type { WebitelAuditV1Answer } from '@webitel/api-services/gen/models';
import { computed, inject } from 'vue';
import { useI18n } from 'vue-i18n';

import WtCheckbox from '../../../../../components/wt-checkbox/wt-checkbox.vue';
import WtRadio from '../../../../../components/wt-radio/wt-radio.vue';
import WtTextarea from '../../../../../components/wt-textarea/wt-textarea.vue';
import updateObject from '../../../../../scripts/updateObject.js';
import { replaceAnswerValue } from '../../../scripts/auditFormAnswer';
import type { AuditFormQuestion } from '../../../scripts/criteriaTree';

const questionModel = defineModel<AuditFormQuestion>('question', {
	required: true,
});
const answerModel = defineModel<WebitelAuditV1Answer | null>('answer', {
	default: null,
});
const readonly = inject<boolean>('readonly', false);

defineProps<{
	/**
	 * question mode, NOT audit form mode
	 */
	mode: 'read' | 'write';
}>();

const { t } = useI18n();

function updateQuestion({ path, value }: { path: string; value: unknown }) {
	if (readonly) return;
	questionModel.value = updateObject({
		obj: questionModel.value,
		path,
		value,
	});
}

const criticalViolationHint = computed(() =>
	questionModel.value.criticalViolation
		? t('webitelUI.auditForm.requireComment.criticalViolationHint')
		: null,
);

const isYes = computed(() => answerModel.value?.score === 1);

const selectedScore = computed(() => answerModel.value?.score ?? false);

const isNa = computed(() => !!answerModel.value?.na);

function updateAnswer(value: Pick<WebitelAuditV1Answer, 'score' | 'na'>) {
	answerModel.value = replaceAnswerValue(answerModel.value, value);
}

function toggleYes(value: boolean | string[]) {
	const boolValue = typeof value === 'boolean' ? value : value.length > 0;
	updateAnswer({
		score: boolValue ? 1 : 0,
	});
}
</script>

<style lang="scss" scoped>
.audit-form-question-yes-write__description :deep(.wt-textarea__textarea) {
  min-height: auto;
}

.audit-form-question-yes-write {
  display: grid;
  grid-template-columns: 3fr 1fr;
  gap: var(--spacing-sm);

  &__require-comment {
    display: flex;
    align-items: center;
    padding-top: var(--spacing-md);
  }
}

.audit-form-question-yes-read {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}
</style>
