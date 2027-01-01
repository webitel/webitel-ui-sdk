<template>
  <div class="wt-single-select" :class="{ 'wt-single-select--has-value': model }">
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
    <p-select
      ref="selectRef"
      v-model="model"
      fluid
      input-class="typo-body-1"
      :invalid="invalid ?? undefined"
      :id="selectId"
      :show-clear="showClear"
      :focus-on-hover="false"
      :disabled="disabled"
      :placeholder="placeholder || label"
      :option-disabled="() => !!props.disabledOptions"
      :options="filteredOptions"
      :option-label="getOptionLabel"
      :option-value="optionValue"
      :data-key="dataKey"
      :size="size ? primevueSizeMap[size] : undefined"
      v-bind="$attrs"
      :pt="{
        listContainer: {
          class: 'wt-scrollbar',
        }
      }"
      @before-show="onDropdownBeforeShow"
      @before-hide="onDropdownBeforeHide"
      @show="onDropdownShow"
      @hide="handleDropdownHide"
    >
      <template #header>
        <wt-input-text
          v-if="filterable"
          ref="filterInput"
          class="wt-single-select__input"
          :model-value="filterText"
          :size="ComponentSize.SM"
          @update:model-value="onFilterModelUpdate"
          @keydown.enter.stop.prevent="onFilterEnter"
        >
          <template #suffix>
            <wt-icon v-if="allowCustomValues && filterText" disabled icon="select-custom-value-enter" />
            <wt-icon disabled icon="search" />
          </template>
        </wt-input-text>
      </template>
      <template #value="{ value, placeholder }">
        <slot
          v-if="model"
          name="value"
          v-bind="{ value, getOptionLabel, placeholder }"
        >
          <span
            v-tooltip="getOptionLabel(value)"
            class="wt-single-select__value"
            @mousedown.stop
          >
            {{ getOptionLabel(value) || placeholder }}&nbsp;
          </span>
        </slot>
        <span
          v-else
          v-tooltip="placeholder"
          class="wt-single-select__placeholder"
        >
          {{ placeholder }}&nbsp;
        </span>
      </template>
      <template #option="{ option }">
        <slot name="option" v-bind="{ option, getOptionLabel }">
          <span
            class="wt-single-select__option-label"
            v-tooltip="getOptionLabel(option)"
          >
            {{ getOptionLabel(option) }}
          </span>
        </slot>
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
      <template #footer v-if="showFooterLoader">
        <div class="wt-single-select__footer">
          <wt-loader :size="ComponentSize.SM" />
        </div>
      </template>
    </p-select>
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
import PSelect from 'primevue/select';
import vTooltip from 'primevue/tooltip';
import { computed, ref, toRefs, useSlots, useTemplateRef } from 'vue';
import { ComponentSize, MessageVariant } from '../../enums';
import { useValidation } from '../../mixins/validationMixin/useValidation';
import type {
	CompatCustomValidator,
	VuelidateFieldLike,
} from '../../mixins/validationMixin/vuelidate/useVuelidateValidation';
import type {
	SelectComponentRef,
	SelectSearchMethod,
	SelectValue,
} from '../_internals/composables/useSelect/types';
import { useSelect } from '../_internals/composables/useSelect/useSelect';
import WtIcon from '../wt-icon/wt-icon.vue';
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';
import WtInputText from '../wt-input-text/wt-input-text.vue';
import WtLabel from '../wt-label/wt-label.vue';
import WtLoader from '../wt-loader/wt-loader.vue';
import WtMessage from '../wt-message/wt-message.vue';

interface Props extends Omit<SelectProps, 'size' | 'options'> {
	label?: string;
	placeholder?: string;
	required?: boolean;
	disabled?: boolean;
	size?: string | null;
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

const primevueSizeMap: Record<string, string> = {
	[ComponentSize.SM]: 'small',
	[ComponentSize.LG]: 'large',
};

// [Claude] Holds a primitive or a whole option object (see the getter), not only strings.
const model = defineModel<SelectValue>({
	default: '',
	get: (value) => {
		if (value == null) return '';
		if (typeof value !== 'object') return value;
		return Object.keys(value).length > 0 ? value : '';
	},
});

const emit = defineEmits<{
	reset: [];
	hide: [];
	'search-change': [
		value: string,
	];
	'search-enter': [
		value: string,
	];
}>();

const selectId = `select-${Math.random().toString(36).slice(2, 11)}`;

const filterInput = useTemplateRef('filterInput');
const selectRef = ref<SelectComponentRef>();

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
	filterInput,
	selectRef,
	searchMethod: computed(() => props.searchMethod),
	selectId: computed(() => selectId),
	isSingle: true,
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

const onFilterModelUpdate = (value: string) => {
	const text = value ?? '';
	filterOptions(text);
	emit('search-change', text);
};

const onFilterEnter = () => {
	emit('search-enter', filterText.value);
	onInputKeydown();
	selectRef.value?.hide?.();
};
</script>

<style scoped>
.wt-single-select {
  width: 100%;
  min-width: 0;
}

/*
  @author @HlukhovYe

  PrimeVue applies data-p="placeholder" to the label span when the selected item
  is not found in visibleOptions (e.g. during search). Override the placeholder
  color since our #value slot renders the correct label from the model directly.
*/
.wt-single-select--has-value :deep(.p-select-label[data-p~='placeholder']) {
  color: inherit;
}

.wt-single-select__option-label {
  user-select: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wt-single-select__value {
  cursor: text;
  user-select: text;
}

/* [Claude] a disabled select sets pointer-events: none on its content; the label still gets hover for its tooltip */
.wt-single-select__value,
.wt-single-select__placeholder {
  pointer-events: auto;
}

.wt-single-select__input {
  padding: var(--spacing-xs);
}

.wt-single-select__footer {
  position: absolute;
  width: calc(100% - var(--scrollbar-width));
  transform: translateY(-100%);
  background: var(--p-select-overlay-background);
  border-bottom-left-radius: var(--p-select-overlay-border-radius);
  border-bottom-right-radius: var(--p-select-overlay-border-radius);
  display: flex;
  justify-content: center;
  padding: var(--spacing-xs) 0;
}
</style>