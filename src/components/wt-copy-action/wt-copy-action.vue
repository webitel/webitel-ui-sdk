<template>
	<wt-icon-btn
v-tooltip="copied ? copiedTooltip : copyTooltip" :icon="copied ? 'done' : 'copy'" class="copy-action"
		v-bind="$attrs" @click="copy" />
</template>

<script>
import copy from 'clipboard-copy';
import Tooltip from '../../directives/tooltip/tooltip';
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';

let copiedIdTimeout = null;

export default {
	name: 'WtCopyAction',
	components: {
		WtIconBtn,
	},
	directives: {
		tooltip: Tooltip,
	},
	/**
	 * @emits {Event} click - Fires when copy button is clicked
	 */
	props: {
		/**
		 * Value to be copied
		 * @type {string}
		 * @required
		 */
		value: {
			type: String,
		},
		/**
		 * Value for tooltips before/after copying. Should have "copy" and "copied" properties
		 * @type {Object}
		 * @default {}
		 */
		tooltips: {
			type: Object,
			default: () => ({}),
		},
	},
	data: () => ({
		copied: false,
	}),
	computed: {
		copyTooltip() {
			return this.tooltips.copy || this.$t('webitelUI.copyAction.copy');
		},
		copiedTooltip() {
			return this.tooltips.copied || this.$t('webitelUI.copyAction.copied');
		},
	},
	methods: {
		async copy() {
			await copy(this.value);
			this.copied = this.value;
			if (copiedIdTimeout) window.clearTimeout(copiedIdTimeout);
			copiedIdTimeout = setTimeout(() => {
				this.copied = null;
			}, 1500);
		},
	},
};
</script>
