<template>
  <article class="audit-form-question-options">
    <div
      v-if="mode === 'write'"
      class="audit-form-question-options-write"
    >
      <options-write-row
        v-for="(option, index) of questionModel.options"
        :key="index"
        :first="index === 0"
        :option="option"
        @delete="deleteQuestionOption(index)"
        @update:option="
          updateQuestion({ path: `options[${index}]`, value: $event })
        "
      />
      <wt-message
        v-if="isAllOptionsNegative"
        :color="MessageColor.ERROR"
        :variant="MessageVariant.SIMPLE"
        :size="ComponentSize.SM"
      >
        {{ $t('webitelUI.auditForm.validations.noNegativeOptions') }}
      </wt-message>
      <wt-divider />
      <wt-textarea
        class="audit-form-question-options-write__description"
        :label="$t('vocabulary.description')"
        :model-value="questionModel.description"
        :disabled="readonly"
        :submit-on-enter="false"
        autoresize
        @update:model-value="updateQuestion({ path: 'description', value: $event })"
      />
      <wt-button
        class="audit-form-question-options-write__add-button"
        :disabled="readonly"
        @click="addQuestionOption"
      >
        {{ $t('reusable.add') }}
      </wt-button>
    </div>
    <div
      v-else-if="mode === 'read'"
      class="audit-form-question-options-read"
    >
      <wt-radio
        v-for="(option, index) of questionModel.options"
        :key="index"
        :label="option.name"
        :selected="selectedValue"
        :value="option.id || option.score!"
        @update:selected="selectOption(option)"
      />
      <wt-radio
        v-if="questionModel.allowNa"
        :label="$t('webitelUI.auditForm.allowNa.label')"
        :selected="isNa"
        :value="true"
        @update:selected="updateAnswer({ na: true })"
      />
    </div>
    <div v-else>Unknown mode: {{ mode }}</div>
  </article>
</template>

<script lang="ts" setup>
import { useVuelidate } from '@vuelidate/core';
import type {
	WebitelAuditV1Answer,
	WebitelAuditV1Option,
} from '@webitel/api-services/gen/models';
import { computed, inject, onMounted } from 'vue';
import {
	WtButton,
	WtDivider,
	WtMessage,
	WtRadio,
	WtTextarea,
} from '../../../../../components';
import {
	ComponentSize,
	MessageColor,
	MessageVariant,
} from '../../../../../enums';
import updateObject from '../../../../../scripts/updateObject.js';
import { generateOption } from '../../../schemas/AuditFormQuestionOptionsSchema';
import { replaceAnswerValue } from '../../../scripts/auditFormAnswer';
import type { AuditFormQuestion } from '../../../scripts/criteriaTree';
import OptionsWriteRow from './audit-form-question-options-write-row.vue';

const questionModel = defineModel<
	AuditFormQuestion & Required<Pick<AuditFormQuestion, 'options'>>
>('question', {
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

const v$ = useVuelidate(
	{
		question: {
			options: {
				noNegativeOptions: (options: WebitelAuditV1Option[]) =>
					options.some(({ score }) => Number(score) >= 0),
			},
		},
	},
	{
		question: questionModel,
	},
	{
		$autoDirty: true,
	},
);

const isAllOptionsNegative = computed(
	() => v$.value.question.options.noNegativeOptions.$invalid,
);

const selectedValue = computed(
	() => answerModel.value?.optionId || (answerModel.value?.score ?? false),
);

const isNa = computed(() => !!answerModel.value?.na);

function updateQuestion({ path, value }: { path: string; value: unknown }) {
	if (readonly) return;
	questionModel.value = updateObject({
		obj: questionModel.value,
		path,
		value,
	});
}

function addQuestionOption() {
	updateQuestion({
		path: 'options',
		value: [
			...questionModel.value.options,
			generateOption(),
		],
	});
}

function deleteQuestionOption(index: number) {
	updateQuestion({
		path: 'options',
		value: questionModel.value.options.toSpliced(index, 1),
	});
}

function updateAnswer(
	value: Pick<WebitelAuditV1Answer, 'score' | 'optionId' | 'na'>,
) {
	answerModel.value = replaceAnswerValue(answerModel.value, value);
}

function selectOption({ id, score }: WebitelAuditV1Option) {
	updateAnswer(
		id
			? {
					optionId: id,
				}
			: {
					score,
				},
	);
}

onMounted(() => v$.value.$touch());
</script>

<style lang="scss" scoped>
.audit-form-question-options-write__description :deep(.wt-textarea__textarea) {
  min-height: auto;
}

.audit-form-question-options-write {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);

  &__add-button {
    align-self: flex-start;
  }
}

.audit-form-question-options-read {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}
</style>
