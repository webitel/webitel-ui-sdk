<template>
  <div class="scroll-to-bottom-btn">
    <wt-button
      icon="arrow-down"
      color="secondary"
      size="sm"
      rounded
      @click="emit('scroll')"
    />
    <span
      v-if="badge"
      class="scroll-to-bottom-btn__badge typo-body-2"
    >
      {{ badge }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { WtButton } from '@webitel/ui-sdk/components';
import { computed } from 'vue';

import { formatUnreadCount } from '../../../scripts/formatUnreadCount';

const props = defineProps<{
	/** unread messages below; none or 0 hides the badge */
	unreadCount?: number;
}>();

const emit = defineEmits<{
	scroll: [];
}>();

const badge = computed(() => formatUnreadCount(props.unreadCount));
</script>

<style scoped>
/* Figma 13340:86338 (button) + 16286:101598 (badge, pinned to its top-right corner) */
.scroll-to-bottom-btn {
  position: absolute;
  right: calc(var(--scrollbar-width) + var(--wt-ws-chat-window-sizes-root-gap) + var(--spacing-xs));
  bottom: var(--spacing-xs);
}

.scroll-to-bottom-btn__badge {
  position: absolute;
  top: calc(var(--spacing-2xs) * -1);
  right: calc(var(--spacing-2xs) * -1);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  /* a circle for one digit, a pill for "99+" */
  min-width: 16px;
  height: 16px;
  padding: 0 var(--spacing-2xs);
  border-radius: var(--border-radius--pill);
  background: var(--p-info-color);
  color: var(--p-info-foreground);
  font-weight: 600;
  pointer-events: none;
}
</style>
