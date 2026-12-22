<template>
  <div
    ref="divider"
    class="chat-unread-divider"
  >
    <wt-chip
      class="chat-unread-divider__chip"
      :color="ChipColor.INFO"
    >
      {{ t('history.newMessages') }}
    </wt-chip>
  </div>
</template>

<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core';
import { WtChip } from '@webitel/ui-sdk/components';
import { ChipColor } from '@webitel/ui-sdk/enums';
import { onBeforeUnmount, useTemplateRef } from 'vue';

import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';

/** how long the divider stays fully in view before it counts as seen (D2, Figma 16286:102329) */
const SEEN_AFTER_MS = 1500;
/** "fully" in view: browsers report 0.99x at fractional positions (zoom, DPR, the 25 % opening offset) */
const FULLY_IN_VIEW_RATIO = 0.99;

const emit = defineEmits<{
	/** fully in view for SEEN_AFTER_MS; once per divider (keyed by its anchor) */
	seen: [];
}>();

const { t } = useChatsV2I18n();

const divider = useTemplateRef<HTMLElement>('divider');

let seenTimer: ReturnType<typeof setTimeout> | null = null;

function stopTimer() {
	if (seenTimer) clearTimeout(seenTimer);
	seenTimer = null;
}

// the viewport root: the history's scroller clips it, so out of the scroller is out of view
const { stop: stopObserving, isActive: isObserving } = useIntersectionObserver(
	divider,
	(entries) => {
		// a record queued before the stop may still arrive
		if (!isObserving.value) return;
		const entry = entries.at(-1);
		const isFullyInView =
			!!entry?.isIntersecting && entry.intersectionRatio >= FULLY_IN_VIEW_RATIO;
		if (!isFullyInView) {
			stopTimer();
			return;
		}
		if (seenTimer) return;
		seenTimer = setTimeout(() => {
			stopTimer();
			stopObserving();
			emit('seen');
		}, SEEN_AFTER_MS);
	},
	{
		threshold: FULLY_IN_VIEW_RATIO,
	},
);

onBeforeUnmount(stopTimer);
</script>

<style scoped>
.chat-unread-divider {
  display: flex;
  justify-content: center;
}

/* New messages, Figma 16286:101629: the info chip with a min width */
.chat-unread-divider__chip {
  justify-content: center;
  min-width: 40px;
}
</style>
