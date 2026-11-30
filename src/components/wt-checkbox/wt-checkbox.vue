<template>
  <div class="wt-checkbox">
    <p-checkbox v-model="model" :binary="isSingle" :disabled="disabled" :input-id="checkboxId" :value="value">
      <template #icon>
        <span class="wt-checkbox__checkmark">
          <wt-icon :color="iconColor" :icon="checkboxIcon" />
        </span>
      </template>
    </p-checkbox>
    <wt-label v-if="hasLabel" :disabled="disabled">
      <!-- @slot Custom label markup -->
      <slot name="label" v-bind="{ label, isChecked, disabled }">
        <div v-if="label" class="wt-checkbox__label">
          {{ label }}
        </div>
      </slot>
    </wt-label>
  </div>
</template>

<script lang="ts" setup>
import type { CheckboxProps } from 'primevue/checkbox';
import PCheckbox from 'primevue/checkbox';
import { computed, useSlots } from 'vue';
import { IconColor } from '../../enums';
import WtIcon from '../wt-icon/wt-icon.vue';
import WtLabel from '../wt-label/wt-label.vue';

/**
 * @emits {boolean | string[]} change - Fires when checkbox value changes. Emits selected value (Boolean or Array)
 */
interface WtCheckboxProps extends CheckboxProps {
	/**
	 * Checkbox value, which should be present in checked list, if checked
	 * @type {string | boolean}
	 * @default ''
	 */
	value?: string | boolean;
	/**
	 * Checkbox label text
	 * @type {string}
	 * @default ''
	 */
	label?: string;
	/**
	 * Disables the checkbox
	 * @type {boolean}
	 * @default false
	 */
	disabled?: boolean;
}

const props = withDefaults(defineProps<WtCheckboxProps>(), {
	value: '',
	label: '',
	disabled: false,
});

/**
 * [V-MODEL] Variable-accumulator, which contains checkbox value (or values, if array)
 * @model selected
 */
const model = defineModel<boolean | string[]>('selected', {
	required: true,
});

const checkboxId = `checkbox-${Math.random().toString(36).slice(2, 11)}`;

const slots = useSlots();

const hasLabel = computed(() => {
	return props.label || slots.label;
});

const isSingle = computed(() => !Array.isArray(model.value));

const isChecked = computed(() => {
	if (isSingle.value) {
		return model.value;
	}
	return Array.isArray(model.value)
		? model.value.includes(String(props.value))
		: false;
});

const checkboxIcon = computed(() => {
	return isChecked.value ? 'checkbox-tick' : '';
});

const iconColor = computed(() => {
	if (props.disabled) return IconColor.DISABLED;
	if (isChecked.value) return IconColor.ACTIVE;
	return undefined;
});
</script>

<style scoped>
.wt-checkbox {
  position: relative;
  display: flex;
  align-items: center;
  user-select: none;
}

.wt-checkbox__checkmark {
  display: inline-flex;
  width: 100%;
  padding-inline: 2px;
}

.wt-checkbox__label {
  cursor: default;
  transition: var(--transition);
}
</style>
