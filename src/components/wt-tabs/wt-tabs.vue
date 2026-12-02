<template>
  <nav
    :class="{
      'wt-tabs--wide': wide,
      [`wt-tabs--${size}`]: true,
    }"
    class="wt-tabs"
  >
    <button
      v-for="tab in tabs"
      :key="tab.value"
      v-tooltip="clippedTabs[tab.value] ? tab.text : null"
      :class="{
        'wt-tab--highlight': tab.value === current.value,
        'wt-tab--disabled': tab.disabled,
        [typographyClass]: true,
      }"
      :value="tab.text"
      :disabled="tab.disabled"
      class="wt-tab"
      type="button"
      @click="open(tab)"
    >
      <slot
        :name="tab.value"
        v-bind="{ tab, current }"
      >
        <span
          :data-tab-value="tab.value"
          class="wt-tab__text"
        >{{ tab.text }}</span>
      </slot>
    </button>

    <div class="wt-tabs__underline">
      <div
        :style="{
          width: `${activeLineWidth}px`,
          transform: `translateX(${activeLineOffset}px)`,
        }"
        class="wt-tab__underline--highlight"
      />
    </div>
  </nav>
</template>

<script>
import { ComponentSize } from '../../enums';

export default {
	name: 'WtTabs',

	model: {
		prop: 'current',
		event: 'change',
	},
	props: {
		current: {
			type: Object,
			default: () => ({}),
		},
		tabs: {
			type: Array,
			default: () => [],
		},
		wide: {
			type: Boolean,
			default: false,
		},
		/**
		 * [Claude] `'md'` (default) | `'sm'` — `'sm'` is used inside `wt-action-bar-new`
		 */
		size: {
			type: String,
			default: ComponentSize.MD,
			validator: (v) =>
				[
					ComponentSize.SM,
					ComponentSize.MD,
				].includes(v),
		},
	},
	emits: [
		'change',
	],
	data: () => ({
		activeLineWidth: 0,
		activeLineOffset: 0,
		// [Claude] tab.value → true when its text is visually clipped (shows tooltip with full text)
		clippedTabs: {},
		resizeObserver: null,
	}),

	computed: {
		typographyClass() {
			return this.size === ComponentSize.SM
				? 'typo-body-2-bold'
				: 'typo-body-1-bold';
		},
	},

	mounted() {
		this.checkClippedTabs();
		if (typeof ResizeObserver !== 'undefined') {
			this.resizeObserver = new ResizeObserver(() => this.checkClippedTabs());
			this.resizeObserver.observe(this.$el);
		}
	},

	updated() {
		this.checkClippedTabs();
	},

	beforeUnmount() {
		this.resizeObserver?.disconnect();
	},

	methods: {
		checkClippedTabs() {
			const clipped = {};
			this.$el?.querySelectorAll?.('.wt-tab__text').forEach((el) => {
				if (el.scrollWidth > el.clientWidth) {
					clipped[el.dataset.tabValue] = true;
				}
			});
			// [Claude] avoid re-render loop: assign only when the set really changed
			const prev = Object.keys(this.clippedTabs).sort().join();
			const next = Object.keys(clipped).sort().join();
			if (prev !== next) this.clippedTabs = clipped;
		},

		open(tab) {
			if (tab.disabled) return;
			this.$emit('change', tab);
			this.moveActiveLine(tab);
		},

		moveActiveLine(newValue) {
			if (!this.current) return;
			if (!this.$refs?.[newValue]?.[0]) return;
			const element = this.$refs[newValue][0];
			this.activeLineWidth = element.clientWidth;
			this.activeLineOffset = element.offsetLeft;
		},
	},
};
</script>

<style scoped>
.wt-tabs {
  display: flex;
  position: relative;
  flex-wrap: nowrap;
  gap: var(--tab-gap);
}

.wt-tabs--wide .wt-tab {
  display: block;
  width: 100%;
}

.wt-tab {
  display: inline-block;
  position: relative;
  max-width: var(--tab-max-width);
  z-index: var(--tab-z-index);
  transition: var(--transition);
  cursor: pointer;
  outline: none;
  border: none;
  background: transparent;
  padding-bottom: calc(var(--tab-padding) + var(--tab-underline-height));
  color: var(--wt-tabs-text-color);
}

.wt-tab::before {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  border-radius: var(--tab-underline-border-radius);
  background: transparent;
  height: var(--tab-underline-height);
  content: '';
}

.wt-tab:focus,
.wt-tab:hover {
  color: var(--wt-tabs-text-hover-color);
}

.wt-tab:focus::before,
.wt-tab:hover::before {
  background: var(--wt-tabs-underline-active-color);
}

.wt-tab--highlight {
  color: var(--wt-tabs-text-active-color);
}

.wt-tab--highlight::before {
  background: var(--wt-tabs-underline-active-color);
}

.wt-tab:disabled {
  cursor: default;
  color: var(--wt-tabs-text-disabled-color);
}

.wt-tab:disabled::before {
  background: transparent;
}

.wt-tab__text {
  display: block;
}

/* [Claude] sm: long names are clipped by the tab edge, no ellipsis (DES-804); md keeps old wrapping */
.wt-tabs--sm .wt-tab__text {
  overflow: hidden;
  text-overflow: clip;
  white-space: nowrap;
}

.wt-tab::after {
  display: block;
  visibility: hidden;
  height: 0;
  overflow: hidden;
  content: attr(value);
  font-weight: bold;
}
</style>
