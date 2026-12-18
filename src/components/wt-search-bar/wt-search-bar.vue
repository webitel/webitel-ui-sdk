<template>
  <wt-input-text
    ref="inputText"
    :model-value="value"
    :placeholder="placeholder || $t('webitelUI.searchBar.placeholder')"
    :invalid="invalid"
    :class="['wt-search-bar', { 'wt-search-bar--full-width': fullWidth }]"
    type="search"
		:v="v"
		:custom-validators="customValidators"
    @update:model-value="handleInput"
    @keydown="handleKeydown"
    @keyup="handleKeyup"
    @focus="emit('focus', $event)"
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
              @click="toggle($event)"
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
import { computed, type PropType, ref, toRefs } from 'vue';

export interface SearchMode {
	value?: string;
	icon?: string;
	[key: string]: unknown;
}

import vTooltip from 'primevue/tooltip';
import { useValidation } from '../../mixins/validationMixin/useValidation';
import type { CompatCustomValidator } from '../../mixins/validationMixin/vuelidate/useVuelidateValidation';
import debounce from '../../scripts/debounce.js';
import WtContextMenu from '../wt-context-menu/wt-context-menu.vue';
import WtHint from '../wt-hint/wt-hint.vue';
import WtIcon from '../wt-icon/wt-icon.vue';
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';
import WtInputText from '../wt-input-text/wt-input-text.vue';
import WtRadio from '../wt-radio/wt-radio.vue';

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

const inputText = ref<{
	focus: () => void;
} | null>(null);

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

const search = debounce((value: string) => {
	emit('search', value);
}, 1000);

function handleInput(value: string) {
	emit('input', value);
	search(value);
}

/**
 * Clears the value and searches at once, replacing a pending debounced search
 */
function clearAndSearch() {
	handleInput('');
	search.flush();
}

/*
 * The key listeners reach wt-input-text through $attrs, which puts them on both
 * the input and its root, so they also get key presses on the suffix buttons.
 */

function handleKeydown(event: KeyboardEvent) {
	if (event.key !== 'Escape') return;
	if (!(event.target instanceof HTMLInputElement)) return;
	/* the root's listener runs second for the same press; a held key repeats */
	if (event.defaultPrevented || event.repeat) return;

	clearAndSearch();
	event.preventDefault();
}

function handleKeyup(event: KeyboardEvent) {
	if (event.key !== 'Enter') return;
	if (!(event.target instanceof HTMLInputElement)) return;

	search(event.target.value);
	search.flush();
	event.preventDefault();
}

function updateSearchMode({ option }: { option: SearchMode }) {
	emit('update:search-mode', option);
	emit('change:search-mode', option);
}

function reset() {
	clearAndSearch();
	emit('reset');
}

defineExpose({
	focus: () => inputText.value?.focus(),
	/**
	 * Clears the value the same way the reset button does: an empty `search`
	 * is emitted at once, replacing a pending debounced one.
	 */
	clear: clearAndSearch,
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

.wt-search-bar__icon-controls {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}
</style>
