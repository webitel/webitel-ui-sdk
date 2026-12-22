<template>
  <div
    class="wt-textarea"
    :class="{
      'wt-textarea--hidden-scrollbar': isScrollHidden,
    }"
  >
    <wt-label
			v-if="hasLabel"
      :disabled="disabled"
      :for="name"
      :required="required"
      :invalid="invalid ?? undefined"
      v-bind="labelProps"
    >
      <!-- @slot Custom input label -->
      <slot
        name="label"
        v-bind="{ label }"
      >
        {{ label }}
      </slot>
    </wt-label>
    <div class="wt-textarea__wrapper">
      <p-textarea
        :id="name"
        ref="textarea-wrapper"
        v-model="model"
        :placeholder="placeholder || label"
        :invalid="invalid ?? undefined"
        :disabled="disabled"
        :rows="rows"
        :auto-resize="autoresize"
        :readonly="readonly"
        class="wt-textarea__textarea"
        @paste="emit('paste', $event)"
        @keydown="handleKeypress"
        @input="handleInput"
        @blur="emit('blur')"
      />
    </div>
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
import type { TextareaProps } from 'primevue/textarea';
import PTextarea from 'primevue/textarea';
import { computed, onMounted, ref, toRef, useSlots, useTemplateRef } from 'vue';
import { ComponentSize, MessageVariant } from '../../enums';
import { useValidation } from '../../mixins/validationMixin/useValidation';
import type {
	CompatCustomValidator,
	VuelidateFieldLike,
} from '../../mixins/validationMixin/vuelidate/useVuelidateValidation';
import type { PrimevueInstance } from '../_internals/types/PrimevueInstance';
import WtLabel from '../wt-label/wt-label.vue';
import WtMessage from '../wt-message/wt-message.vue';

/**
 * @emits {string} input - Fires when textarea value changes. Emits value
 * @emits {void} enter - Fires at enter key press if autoresize is on
 * @emits {Event} paste - Fires on paste event
 * @emits {void} blur - Fires on blur event
 * @emits {KeyboardEvent} keydown - Fires on keydown event
 * @emits {Event} * - Plus all native textarea events
 */
interface Props extends /* @vue-ignore */ TextareaProps {
	/**
	 * Textarea label
	 * @type {string}
	 * @default ''
	 */
	label?: string;
	/**
	 * Textarea placeholder
	 * @type {string}
	 * @default label value
	 */
	placeholder?: string;
	/**
	 * Native textarea readonly attribute
	 * @type {boolean}
	 * @default false
	 */
	readonly?: boolean;
	/**
	 * Native textarea disabled attribute
	 * @type {boolean}
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * Marks textarea as required
	 * @type {boolean}
	 * @default false
	 */
	required?: boolean;
	/**
	 * Input id name for label association
	 * @type {string}
	 * @default ''
	 */
	name?: string;
	/**
	 * Number of rows in textarea
	 * @type {number}
	 * @default 1
	 */
	rows?: number;
	/**
	 * Object with props, passed down to wt-label as props
	 * @type {Object}
	 */
	labelProps?: Record<string, unknown>;
	/**
	 * Enables auto-resize. If passed, "Enter" key press emits "enter" event, new line is shift+enter
	 * @type {boolean}
	 * @default false
	 */
	autoresize?: boolean;
	/**
	 * @author PolinaSukhorukova-webitel
	 *
	 * [WTEL-10388](https://webitel.atlassian.net/browse/WTEL-10388)
	 * Decouples submit-on-Enter from `autoresize` so a consumer can keep
	 * auto-height while Enter inserts a newline (e.g. mobile chat).
	 * @type {boolean}
	 * @default true
	 */
	submitOnEnter?: boolean;
	/**
	 * Validation rules
	 */
	v?: VuelidateFieldLike;
	regleValidation?: SuperCompatibleRegleFieldStatus;
	/**
	 * Custom validators array
	 * @type {Array<{name: string, text: string}>}
	 * @default []
	 */
	customValidators?: CompatCustomValidator[];
}

const props = withDefaults(defineProps<Props>(), {
	label: '',
	placeholder: undefined,
	readonly: false,
	disabled: false,
	required: false,
	name: '',
	rows: 1,
	labelProps: undefined,
	autoresize: false,
	submitOnEnter: true,
	v: undefined,
	customValidators: () => [],
});

/**
 * [V-MODEL] Textarea value
 * @model modelValue
 */
const model = defineModel<string>();

const textareaWrapperRef = useTemplateRef('textarea-wrapper');

const emit = defineEmits([
	'enter',
	'paste',
	'blur',
	'keydown',
]);

const isScrollHidden = ref(false);

const slots = useSlots();

const hasLabel = computed(() => {
	return props.label || slots.label;
});

const { isValidation, invalid, validationText, validationTextColor } =
	useValidation({
		v: toRef(props, 'v'),
		customValidators: toRef(props, 'customValidators'),
		regleValidation: toRef(props, 'regleValidation'),
	});

const handleKeypress = (event: KeyboardEvent) => {
	emit('keydown', event);
	if (!props.autoresize) return;

	if (props.submitOnEnter && event.key === 'Enter' && !event.shiftKey) {
		emit('enter');
		event.preventDefault();
	}
};

const handleInput = () => {
	checkTextareaHeight();
};

/**
 * @author YeHlukhov
 *
 * Primevue by default shows scrollbar for autoresize textarea with overflow: auto,
 * so this function checks textarea height and adds/removes wt-hidden-scrollbar class
 */
const checkTextareaHeight = async () => {
	if (!props.autoresize) return;

	// [Claude] PrimeVue's published instance types don't declare `$el`.
	const textareaEl = (textareaWrapperRef.value as PrimevueInstance | null)?.$el;

	// [Claude] Same result as before for a missing element, where both sides were undefined.
	if (!textareaEl) {
		isScrollHidden.value = true;
		return;
	}

	// firstly textarea renders widths are equal, then clientHeight changes for 2px by primevue extra space
	if (
		textareaEl.scrollHeight === textareaEl.clientHeight ||
		textareaEl.scrollHeight === textareaEl.clientHeight + 2
	) {
		isScrollHidden.value = true;
	} else {
		isScrollHidden.value = false;
	}
};

onMounted(() => {
	checkTextareaHeight();
});
</script>

<style scoped>
.wt-textarea__wrapper {
  height: 100%;
}

.wt-textarea__textarea {
  transition: var(--transition);
  display: block;
  box-sizing: border-box;
  width: 100%;
  resize: none;
}

.wt-textarea--hidden-scrollbar :deep(textarea)::-webkit-scrollbar {
  display: none;
}
</style>
