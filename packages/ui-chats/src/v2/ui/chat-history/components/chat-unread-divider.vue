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
import { WtChip } from '@webitel/ui-sdk/components';
import { ChipColor } from '@webitel/ui-sdk/enums';
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue';

import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';

/** how long the divider stays fully in view before it counts as seen (D2, Figma 16286:102329) */
const SEEN_AFTER_MS = 1500;

const emit = defineEmits<{
	/** fully in view for SEEN_AFTER_MS; once per divider (keyed by its anchor) */
	seen: [];
}>();

const { t } = useChatsV2I18n();

const divider = useTemplateRef<HTMLElement>('divider');

let observer: IntersectionObserver | null = null;
let seenTimer: ReturnType<typeof setTimeout> | null = null;

function stopTimer() {
	if (seenTimer) clearTimeout(seenTimer);
	seenTimer = null;
}

function stopObserving() {
	stopTimer();
	observer?.disconnect();
	observer = null;
}

onMounted(() => {
	if (!divider.value || typeof IntersectionObserver === 'undefined') return;
	// the viewport root: the history's scroller clips it, so out of the scroller is out of view
	observer = new IntersectionObserver(
		(entries) => {
			// a record queued before disconnect may still arrive
			if (!observer) return;
			const entry = entries.at(-1);
			const isFullyInView =
				!!entry?.isIntersecting && entry.intersectionRatio >= 1;
			if (!isFullyInView) {
				stopTimer();
				return;
			}
			if (seenTimer) return;
			seenTimer = setTimeout(() => {
				stopObserving();
				emit('seen');
			}, SEEN_AFTER_MS);
		},
		{
			threshold: 1,
		},
	);
	observer.observe(divider.value);
});

onBeforeUnmount(stopObserving);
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
