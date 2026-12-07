<template>
  <wt-button
    v-if="isCollapsed"
    ref="expandButton"
    v-tooltip="placeholderText"
    :aria-label="placeholderText"
    :aria-expanded="false"
    :color="ButtonColor.SECONDARY"
    :size="ComponentSize.SM"
    :variant="ButtonVariant.TEXT"
    class="wt-search-bar wt-search-bar--collapsed"
    icon="search"
    @click="expand"
  />
  <wt-input-text
    v-else
    ref="input"
    :model-value="value"
    :placeholder="placeholderText"
    :invalid="invalid"
    :size="size"
    :class="['wt-search-bar', {
      'wt-search-bar--full-width': fullWidth,
      'wt-search-bar--collapsible': collapsible,
    }]"
    type="search"
		:v="v"
		:custom-validators="customValidators"
    @update:model-value="handleInput"
    @keyup="handleKeyup"
    @focus="emit('focus', $event)"
    @blur="handleBlur"
  >
    <template #prefix>
      <wt-icon
        :color="invalidColorProvider"
        :icon="(typeof searchMode === 'object' && searchMode?.icon) || 'search'"
      />
    </template>

    <template #suffix v-if="isSuffixShow">
      <div class="wt-search-bar__icon-controls">
        <wt-icon-btn
          v-if="value"
          :color="invalidColorProvider"
          :icon="resetIcon"
          class="wt-search-bar__reset-icon-btn"
          @click="reset"
        />
        <wt-hint
          v-if="hint"
          :icon-color="invalidColorProvider"
        >
          {{ hint }}
        </wt-hint>

        <wt-context-menu
          v-if="searchMode"
          :options="searchModeOptions"
          @click="updateSearchMode"
        >
          <template #activator="{ toggle }">
            <wt-icon-btn
              v-tooltip="$t('webitelUI.searchBar.settingsHint')"
              :color="invalid ? 'error' : 'default'"
              icon="filter"
              @click="toggle"
            />
          </template>

          <template #option="{ value, text }">
            <wt-radio
              :label="text"
              :selected="
                (typeof searchMode === 'string'
                  ? searchMode
                  : searchMode.value) === value
              "
              :value="true"
            />
          </template>
        </wt-context-menu>

        <slot
          :invalid="invalid"
          name="additional-actions"
        />
      </div>
    </template>
  </wt-input-text>
</template>

<script lang="ts" setup>
import {
	computed,
	nextTick,
	type PropType,
	ref,
	toRefs,
	useTemplateRef,
} from 'vue';
import { useI18n } from 'vue-i18n';

import { ButtonColor, ButtonVariant, ComponentSize } from '../../enums';
import WtButton from '../wt-button/wt-button.vue';

export interface SearchMode {
	value?: string;
	icon?: string;
	[key: string]: unknown;
}

import { useValidation } from '../../mixins/validationMixin/useValidation';
import type { CompatCustomValidator } from '../../mixins/validationMixin/vuelidate/useVuelidateValidation';
import debounce from '../../scripts/debounce.js';

const props = defineProps({
	v: {
		type: Object,
	},
	customValidators: {
		type: Array as PropType<CompatCustomValidator[]>,
		default: () => [],
	},
	/**
	 * Current search-bar value (`v-model`)
	 */
	value: {
		type: String,
		default: '',
	},
	/**
	 * search-bar placeholder
	 */
	placeholder: {
		type: String,
	},
	hint: {
		type: String,
		description: 'Adds hint icon + tooltip with text, passed as "hint" prop',
	},
	/**
	 * icon of the reset (close) button
	 */
	resetIcon: {
		type: String,
		default: 'close',
	},
	searchMode: {
		type: [
			String,
			Object,
		] as PropType<string | SearchMode>,
	},
	searchModeOptions: {
		type: Array as PropType<SearchMode[]>,
		default: () => [],
	},
	/**
	 * When true, width is unset (parent controls width). When false, uses --wt-search-bar-width.
	 */
	fullWidth: {
		type: Boolean,
		default: false,
	},
	/**
	 * [Claude] When true, shows a search button that expands into the input on click.
	 * Collapses back on blur / Esc while the value is empty; stays expanded while there is a value.
	 */
	collapsible: {
		type: Boolean,
		default: false,
	},
	/**
	 * [Claude] Input size, passed to wt-input-text (`'sm'` = 32px height)
	 */
	size: {
		type: String as PropType<ComponentSize | null>,
		default: null,
	},
});

const emit = defineEmits<{
	/**
	 * @param value - search-bar value
	 */
	input: [
		string,
	];
	/**
	 * @param value - search-bar value
	 */
	search: [
		string,
	];
	/**
	 * @param value - search-bar value
	 */
	enter: [
		string,
	];
	/**
	 * @param option - selected search mode
	 */
	'update:search-mode': [
		string | object,
	];
	/**
	 * @deprecated
	 * @param option - selected search mode
	 */
	'change:search-mode': [
		string | object,
	];
	/**
	 * @param event - native focus event from the underlying input
	 */
	focus: [
		FocusEvent,
	];
	/**
	 * the reset (close) button cleared the value
	 */
	reset: [];
}>();

const { v, customValidators } = toRefs(props);

const { invalid } = useValidation({
	v,
	customValidators,
});

const invalidColorProvider = computed(() =>
	invalid.value ? 'error' : 'default',
);

const isSuffixShow = computed(
	() => props.value || props.searchMode || props.hint,
);

const { t } = useI18n();

const placeholderText = computed(
	() => props.placeholder || t('webitelUI.searchBar.placeholder'),
);

const input = useTemplateRef<{
	focus: () => void;
	$el: HTMLElement;
}>('input');
const expandButton = useTemplateRef<{
	$el: HTMLElement;
}>('expandButton');

// [Claude] collapsible: 32×32 search button (template root) that expands into the input (DES-804)
const expanded = ref(false);
// [Claude] a non-empty value always keeps the input visible, so an active search is never hidden
const isCollapsed = computed(
	() => props.collapsible && !expanded.value && !props.value,
);

const expand = async () => {
	expanded.value = true;
	await nextTick();
	input.value?.focus();
};

const collapse = async ({ focusButton = false } = {}) => {
	if (!props.collapsible || props.value) return;
	expanded.value = false;
	if (focusButton) {
		await nextTick();
		expandButton.value?.$el?.focus?.();
	}
};

function handleBlur(event: FocusEvent) {
	// [Claude] focus moved inside the search bar (reset / search mode buttons) → keep it open
	const next = event.relatedTarget as Node | null;
	if (next && input.value?.$el?.contains?.(next)) return;
	collapse();
}

const search = debounce((value: string) => {
	emit('search', value);
}, 1000);

function handleInput(value: string) {
	emit('input', value);
	search(value);
}

function handleKeyup(event: KeyboardEvent) {
	if (event.key === 'Enter') {
		search((event.target as HTMLInputElement).value);
		event.preventDefault();
	} else if (event.key === 'Esc') {
		handleInput('');
		event.preventDefault();
	} else if (props.collapsible && event.key === 'Escape') {
		// [Claude] only collapsible mode reacts to `Escape`, so existing search bars keep their behaviour
		handleInput('');
		event.preventDefault();
		// [Claude] value is cleared by the parent, so collapse after the prop updates
		nextTick(() =>
			collapse({
				focusButton: true,
			}),
		);
	}
}

function updateSearchMode({ option }: { option: SearchMode }) {
	emit('update:search-mode', option);
	emit('change:search-mode', option);
}

function reset() {
	handleInput('');
	emit('reset');
	input.value?.focus();
}

defineExpose({
	focus: () => input.value?.focus(),
	/**
	 * Clears the value the same way the reset button does, so a pending
	 * debounced `search` is replaced by an empty one.
	 */
	clear: () => handleInput(''),
});
</script>

<style scoped>
.wt-search-bar {
	/*
	@author HlukhovYe
	fixed width to prevent component from growing
	https://webitel.atlassian.net/browse/WTEL-8812
	*/
	width: var(--wt-search-bar-width);
}

/*
 * @author volodymyr
 * Fixed width of search bar in popups
 * https://webitel.atlassian.net/browse/WTEL-8995
 */
.wt-search-bar--full-width {
	width: 100%;
}

.wt-search-bar--collapsible {
	width: var(--wt-search-bar-collapsible-width);
}

/* [Claude] collapsed button keeps its own 32×32 size, not the search bar width */
.wt-search-bar--collapsed {
	width: auto;
}

.wt-search-bar__icon-controls {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}
</style>
