<template>
  <div class="wt-input-text">
    <wt-label
      v-if="hasLabel"
      v-bind="labelProps"
      :disabled="disabled"
      :for="inputId"
      :invalid="invalid ?? undefined"
    >
      <slot
        name="label"
        v-bind="{ label }"
      >
        {{ requiredLabel }}
      </slot>
    </wt-label>
    <p-input-group>
      <p-input-group-addon
        v-if="$slots.prefix"
        class="wt-input-text__addon typo-body-1"
      >
        <slot name="prefix" />
      </p-input-group-addon>
      <p-input-text
        :id="inputId"
        ref="inputText"
        v-tooltip="tooltipText"
        :model-value="model"
        :disabled="disabled"
        :invalid="invalid"
        :placeholder="placeholder || label"
        class="wt-input-text__input typo-body-1"
        :class="{ 'wt-input-text__input--masked': isInputMasked }"
        :inputmode="inputMode"
        :size="size ? primevueSizeMap[size] : undefined"
        v-bind="$attrs"
        v-on="listeners"
        @update:model-value="inputHandler"
        @keyup="handleKeyup"
        @focus="emit('focus', $event)"
        @blur="handleBlur"
      />
      <p-input-group-addon
        v-if="hideInputValue || $slots.suffix"
        class="wt-input-text__addon typo-body-1"
      >
        <wt-icon-btn
          v-if="hideInputValue"
          :icon="eyeIconName"
          :disabled="disabled"
          @click="isValueHidden = !isValueHidden"
        />
        <slot name="suffix" />
      </p-input-group-addon>
    </p-input-group>
    <wt-message
      v-if="isValidation && validationText && !hideInputInfo"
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
import type { InputTextProps } from 'primevue';
import PInputGroup from 'primevue/inputgroup';
import PInputGroupAddon from 'primevue/inputgroupaddon';
import PInputText from 'primevue/inputtext';
import type { InputHTMLAttributes } from 'vue';
import {
	computed,
	getCurrentInstance,
	ref,
	toRefs,
	useSlots,
	useTemplateRef,
} from 'vue';
import { ComponentSize, MessageVariant } from '../../enums';
import { useValidation } from '../../mixins/validationMixin/useValidation';
import type {
	CompatCustomValidator,
	VuelidateFieldLike,
} from '../../mixins/validationMixin/vuelidate/useVuelidateValidation';
import { useInputControl } from '../_internals/composables';
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';
import WtLabel from '../wt-label/wt-label.vue';
import WtMessage from '../wt-message/wt-message.vue';

/** native attrs are omitted: keeping them overflows prop inference (TS2590) */
interface WtInputTextProps
	extends /* @vue-ignore */ Omit<InputTextProps, keyof InputHTMLAttributes> {
	label?: string;
	labelProps?: Record<string, unknown>;
	type?: string;
	size?: string | null;
	placeholder?: string;
	disabled?: boolean;
	required?: boolean;
	preventTrim?: boolean;
	v?: VuelidateFieldLike;
	regleValidation?: SuperCompatibleRegleFieldStatus;
	customValidators?: CompatCustomValidator[];
	hideInputInfo?: boolean;
	hideInputValue?: boolean;
}

const props = withDefaults(defineProps<WtInputTextProps>(), {
	label: '',
	labelProps: () => ({}),
	type: 'text',
	size: null,
	placeholder: '',
	disabled: false,
	required: false,
	preventTrim: false,
	v: null,
	customValidators: () => [],
	hideInputInfo: false,
	hideInputValue: false,
});

const primevueSizeMap: Record<string, string> = {
	[ComponentSize.SM]: 'small',
	[ComponentSize.LG]: 'large',
};

const model = defineModel<string>({
	default: '',
});

const inputText = useTemplateRef('inputText');

const inputId = `input-text-${Math.random().toString(36).slice(2, 11)}`;

const emit = defineEmits<{
	/**
	 * @param event - native focus event from the underlying input
	 */
	focus: [
		FocusEvent,
	];
	blur: [
		FocusEvent,
	];
}>();

const slots = useSlots();

// $listeners is used for compat mode in consuming applications
const listeners = computed(
	() =>
		(
			getCurrentInstance()?.proxy as {
				$listeners?: Record<string, unknown>;
			} | null
		)?.$listeners,
);

const { v, customValidators, regleValidation } = toRefs(props);

const { isValidation, invalid, validationText, validationTextColor } =
	useValidation({
		v,
		customValidators,
		regleValidation,
	});

const { focus, handleKeyup } = useInputControl(inputText);

const hasLabel = computed(() => {
	return props.label || slots.label;
});

const requiredLabel = computed(() => {
	const isRequired = props.required || (props.v && 'required' in props.v);
	return isRequired ? `${props.label}*` : props.label;
});

// [Claude] PrimeVue types the value as optional; InputText always emits the field's string.
const inputHandler = (value: string | undefined) => {
	model.value = value ?? '';
};

// [Claude] `type` has always been forwarded as `inputmode`; PrimeVue types that attribute as the HTML inputmode values.
const inputMode = computed(() => props.type as InputTextProps['inputmode']);

const handleBlur = (event: FocusEvent) => {
	if (!props.preventTrim && typeof model.value === 'string') {
		const trimmed = model.value.trim();
		/*
		 * defineModel re-emits an unchanged value if the parent changed it
		 * after the last input, so only a real trim is assigned
		 */
		if (trimmed !== model.value) model.value = trimmed;
	}
	emit('blur', event);
};

const isValueHidden = ref(props.hideInputValue);

const isInputMasked = computed(
	() => !!model.value?.length && isValueHidden.value,
);

// [Claude] the value, or the placeholder while it's empty; never a hidden value
const tooltipText = computed(() =>
	isInputMasked.value ? '' : model.value || props.placeholder || props.label,
);

const eyeIconName = computed(() =>
	isValueHidden.value ? 'eye--opened' : 'eye--closed',
);

defineExpose({
	focus,
});
</script>

<style scoped>
.wt-input-text__input--masked {
  font-family: 'text-security-disc', sans-serif;
  -webkit-text-security: disc;
}
</style>
