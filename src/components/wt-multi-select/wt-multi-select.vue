<template>
  <div class="wt-multi-select">
    <wt-label 
      v-if="hasLabel" 
      :disabled="disabled" 
      :invalid="invalid ?? undefined" 
      class="wt-select__label" 
      v-bind="labelProps">
      <!-- @slot Custom input label -->
      <slot name="label" v-bind="{ label }">
        {{ requiredLabel }}
      </slot>
    </wt-label>
    <p-multi-select
      ref="selectRef"
      v-model="model"
      fluid
      input-class="typo-body-1"
      :display="chipsView ? 'chip' : 'comma'"
      :show-toggle-all="false"
      :invalid="invalid ?? undefined"
      :id="selectId"
      :show-clear="showClear"
      :focus-on-hover="false"
      :auto-option-focus="true"
      :disabled="disabled"
      :placeholder="placeholder || label"
      :option-disabled="() => !!props.disabledOptions"
      :options="filteredOptions"
      :option-label="getOptionLabel"
      :option-value="optionValue"
      :max-selected-labels="MAX_SELECTED_LABELS"
      :selectedItemsLabel="`${model.length} ${t('webitelUI.select.selectedItemsLabel')}`"
      :data-key="dataKey"
      :pt="{
        label: {
          class: 'typo-body-1',
        },
        listContainer: {
          class: 'wt-scrollbar',
        }
      }"
      v-bind="$attrs"
      @before-show="onDropdownBeforeShow"
      @before-hide="onDropdownBeforeHide"
      @show="onDropdownShow"
      @hide="handleDropdownHide"
    >
      <template v-if="!chipsView" #value="{ value, placeholder }">
        <span 
          v-if="value && value.length"
          v-tooltip="value.map((v: SelectOption) => getOptionLabel(v)).join(', ')"
          class="wt-multi-select__value"
          @mousedown.stop
        >
          <template v-if="value.length > MAX_SELECTED_LABELS">
            {{ value.length }} {{ t('webitelUI.select.selectedItemsLabel') }}
          </template>
          <template v-else>
            {{ value.map((v: SelectOption) => getOptionLabel(v)).join(', ') }}
          </template>
        </span>
        <span
          v-else
          v-tooltip="placeholder"
          class="p-placeholder wt-multi-select__placeholder"
        >{{ placeholder }}&nbsp;</span>
      </template>
      <template #header>
        <wt-input-text
          v-if="filterable"
          ref="filterInput"
          class="wt-multi-select__input"
          :model-value="filterText"
          :size="ComponentSize.SM"
          @update:model-value="filterOptions($event)"
          @keydown.enter.stop="onInputKeydown"
        >
          <template #suffix>
            <wt-icon v-if="allowCustomValues && filterText" disabled icon="select-custom-value-enter" />
            <wt-icon disabled icon="search" />
          </template>
        </wt-input-text>
      </template>
      <template #option="{ option }">
        <span
          class="wt-multi-select__option-label"
          v-tooltip="getOptionLabel(option)"
        >
          {{ getOptionLabel(option) }}
        </span>
      </template>
      <template #itemcheckboxicon="{checked}">
        <wt-checkbox
          :selected="checked"
          class="wt-multi-select__option-checkbox"
        />
      </template>
      <template #clearicon>
        <wt-icon-btn 
          v-if="showClear && model"  
          icon="close" 
          @click="clearValue"
        />
      </template>
      <template #dropdownicon>
        <wt-icon :icon="isDropdownOpen ? 'arrow-up' : 'arrow-down'" />
      </template>
      <template #loadingicon>
        <wt-loader :size="ComponentSize.SM" />
      </template>
      <template #chip="{ value, removeCallback }">
        <wt-chip
          removable
          :color="ChipColor.MAIN"
          @remove="removeCallback($event, value)"
          @mousedown.stop
        >
          {{ getOptionLabel(value) }}
        </wt-chip>
      </template>
      <template #footer v-if="showFooterLoader">
        <div class="wt-multi-select__footer">
          <wt-loader :size="ComponentSize.SM" />
        </div>
      </template>
    </p-multi-select>
    <wt-message
      v-if="isValidation && validationText"
      :color="validationTextColor"
      :variant="MessageVariant.SIMPLE"
      :size="ComponentSize.SM"
    >
      {{ validationText }}
    </wt-message>
  </div>
</template>

<script setup lang="ts">
import type { SuperCompatibleRegleFieldStatus } from '@regle/core';
import type { SelectProps } from 'primevue';
import PMultiSelect from 'primevue/multiselect';
import vTooltip from 'primevue/tooltip';
import { computed, ref, toRefs, useSlots, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { ChipColor, ComponentSize, MessageVariant } from '../../enums';
import { useValidation } from '../../mixins/validationMixin/useValidation';
import type {
	CompatCustomValidator,
	VuelidateFieldLike,
} from '../../mixins/validationMixin/vuelidate/useVuelidateValidation';
import type {
	SelectComponentRef,
	SelectOption,
	SelectSearchMethod,
} from '../_internals/composables/useSelect/types';
import { useSelect } from '../_internals/composables/useSelect/useSelect';
import { toArray } from '../_internals/composables/useSelect/useSelectUtils';
import WtCheckbox from '../wt-checkbox/wt-checkbox.vue';
import WtChip from '../wt-chip/wt-chip.vue';
import WtIcon from '../wt-icon/wt-icon.vue';
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';
import WtInputText from '../wt-input-text/wt-input-text.vue';
import WtLabel from '../wt-label/wt-label.vue';
import WtLoader from '../wt-loader/wt-loader.vue';
import WtMessage from '../wt-message/wt-message.vue';

interface Props extends Omit<SelectProps, 'options'> {
	label?: string;
	placeholder?: string;
	required?: boolean;
	disabled?: boolean;
	/**
	 * true disables all options but keeps dropdown visible
	 */
	disabledOptions?: boolean;
	/**
	 * true — the select will only show options returned by the API, never prepending the current model value if it is missing from the list
	 */
	strictApiOptions?: boolean;
	/**
	 * false disables options search
	 */
	filterable?: boolean;
	autoOpen?: boolean;
	/**
	 * true shows the clear button
	 */
	showClear?: boolean;
	/** readonly so consumers can pass `as const` option lists */
	options?: readonly unknown[];
	optionLabel?: string;
	optionValue?: string;
	/**
	 * A property to uniquely identify an option.
	 */
	dataKey?: string;
	/**
	 * Function that returns filtered options for server-side search
	 */
	searchMethod?: SelectSearchMethod;
	/**
	 * true allows adding custom values through the filter input
	 */
	allowCustomValues?: boolean;
	/**
	 * true emits custom values through the filter input instead of adding them automatically
	 */
	manualCustomValues?: boolean;
	chipsView?: boolean;
	labelProps?: object;
	v?: VuelidateFieldLike;
	regleValidation?: SuperCompatibleRegleFieldStatus;
	customValidators?: CompatCustomValidator[];
}

const props = withDefaults(defineProps<Props>(), {
	filterable: true,
	showClear: true,
	options: () => [],
	optionLabel: 'label',
	dataKey: 'id',
	labelProps: () => ({}),
	customValidators: () => [],
});

const model = defineModel<SelectOption>({
	default: [],
	get(value) {
		return toArray(value);
	},
});

const { t } = useI18n();

const MAX_SELECTED_LABELS = 3;

const selectId = `select-${Math.random().toString(36).slice(2, 11)}`;

const filterInput = useTemplateRef('filterInput');
const selectRef = ref<SelectComponentRef>();

const emit = defineEmits<{
	'add:custom-value': [
		value: string,
	];
	reset: [];
	hide: [];
}>();

const {
	showFooterLoader,
	isDropdownOpen,
	filterText,
	filteredOptions,
	getOptionLabel,
	onDropdownBeforeShow,
	onDropdownBeforeHide,
	onDropdownShow,
	onDropdownHide,
	filterOptions,
	onInputKeydown,
	clearValue,
} = useSelect({
	selected: model,
	options: computed(() => [
		...props.options,
	]),
	optionLabel: computed(() => props.optionLabel),
	optionValue: computed(() => props.optionValue),
	dataKey: computed(() => props.dataKey),
	allowCustomValues: computed(() => props.allowCustomValues),
	manualCustomValues: props.manualCustomValues,
	filterInput,
	selectRef,
	searchMethod: computed(() => props.searchMethod),
	selectId: computed(() => selectId),
	isSingle: false,
	autoOpen: () => props.autoOpen,
	strictApiOptions: computed(() => props.strictApiOptions),
	emit,
});

const slots = useSlots();

const { v, customValidators, regleValidation } = toRefs(props);

const { isValidation, invalid, validationText, validationTextColor } =
	useValidation({
		v,
		customValidators,
		regleValidation,
	});

const hasLabel = computed(() => {
	return props.label || slots.label;
});

const requiredLabel = computed(() => {
	const isRequired = props.required || (props.v && 'required' in props.v);
	return isRequired ? `${props.label}*` : props.label;
});

const handleDropdownHide = () => {
	onDropdownHide();
	emit('hide');
};
</script>

<style scoped>
.wt-multi-select {
  width: 100%;
  min-width: 0;
}

.wt-multi-select__value {
  cursor: text;
  user-select: text;
}

/* [Claude] a disabled select sets pointer-events: none on its content; the label still gets hover for its tooltip */
.wt-multi-select__value,
.wt-multi-select__placeholder {
  pointer-events: auto;
}

.wt-multi-select__option-label {
  user-select: none;
}

.wt-multi-select__option-checkbox {
  pointer-events: none;
}

.wt-multi-select__input {
  padding: var(--spacing-xs);
}

.wt-multi-select__footer {
  position: absolute;
  width: calc(100% - var(--scrollbar-width));
  transform: translateY(-100%);
  background: var(--p-multiselect-overlay-background);
  border-bottom-left-radius: var(--p-multiselect-overlay-border-radius);
  border-bottom-right-radius: var(--p-multiselect-overlay-border-radius);
  display: flex;
  justify-content: center;
  padding: var(--spacing-xs) 0;
}
</style>