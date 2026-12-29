<template>
  <span
    :class="{ 'wt-badge-wrapper': $slots.default }"
    class="wt-badge-root"
  >
    <span
      v-if="$slots.default"
      class="wt-badge-trigger"
    >
      <slot />
    </span>
    <p-badge
      v-if="!props.hidden"
      :value="statusIcon ? undefined : displayedValue"
      :class="[
        props.color && `wt-badge--color-${props.color}`,
        {
          'wt-badge--overlay': $slots.default,
          'wt-badge--no-padding': statusIcon || $slots['badge-content'],
        },
				`wt-badge--size-${size}`,
      ]"
      class="wt-badge"
    >
      <wt-icon
        v-if="statusIcon"
        :icon="statusIcon"
        class="wt-badge__status-icon"
      />
      <slot
        v-else
        name="badge-content"
      />
    </p-badge>
  </span>
</template>

<script setup lang="ts">
import PBadge from 'primevue/badge';
import { computed } from 'vue';
import { BadgeColor, ComponentSize } from '../../enums';
import WtIcon from '../wt-icon/wt-icon.vue';

interface Props {
	value?: string | number;
	max?: number;
	color?: BadgeColor | null;
	size?: ComponentSize;
	hidden?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
	value: '',
	color: BadgeColor.ERROR,
	size: ComponentSize.SM,
	hidden: false,
});

// [Claude] status badges from the DS draw only their status icon, never a value or slot content
const statusIconMap: Partial<Record<BadgeColor, string>> = {
	[BadgeColor.DND]: 'status-dnd',
	[BadgeColor.PAUSE]: 'status-pause',
	[BadgeColor.ONLINE_CC]: 'status-online-cc',
};

const displayedValue = computed(() =>
	props.max && Number(props.value) > props.max ? `${props.max}+` : props.value,
);

const statusIcon = computed(() =>
	props.color ? statusIconMap[props.color] : undefined,
);
</script>

<style scoped>
/* [Claude] inline-flex keeps the badge off the text baseline, so icon and text badges line up the same */
.wt-badge-root {
  display: inline-flex;
  vertical-align: middle;
}

.wt-badge-wrapper {
  position: relative;
}

.wt-badge-trigger {
  display: flex;
  flex: 1;
}

.wt-badge--overlay {
  position: absolute;
  top: 0;
  right: 0;
}

.wt-badge--no-padding {
  padding: 0;
}

/* [Claude] the icon box fills the badge (8 / 16 / 24px) and its glyph takes the badge's text color */
.wt-badge__status-icon {
  --icon-color: currentColor;
  width: auto;
  height: 100%;
  aspect-ratio: 1;
}
</style>
