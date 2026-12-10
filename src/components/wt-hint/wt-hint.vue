<template>
  <wt-tooltip class="wt-hint">
    <template #activator>
      <wt-icon-btn
        :color="iconColor"
        icon="rounded-info"
        size="sm"
      />
    </template>
    <slot />
  </wt-tooltip>
</template>

<script>
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';
import WtTooltip from '../wt-tooltip/wt-tooltip.vue';

export default {
	name: 'WtHint',
	components: {
		WtIconBtn,
		WtTooltip,
	},
	props: {
		iconColor: {
			type: String,
			default: 'info',
		},
	},
};
</script>


