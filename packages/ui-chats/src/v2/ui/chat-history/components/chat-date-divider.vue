<template>
  <div class="chat-date-divider">
    <wt-chip
      class="chat-date-divider__chip"
      :color="ChipColor.SECONDARY"
    >
      {{ label }}
    </wt-chip>
  </div>
</template>

<script setup lang="ts">
import { WtChip } from '@webitel/ui-sdk/components';
import { ChipColor } from '@webitel/ui-sdk/enums';
import { computed } from 'vue';

import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';
import { formatDividerDate } from '../../../scripts/formatDate';

const props = defineProps<{
	date: number;
}>();

const { t, locale } = useChatsV2I18n();

const label = computed(() =>
	formatDividerDate(props.date, {
		locale: locale.value,
		todayLabel: t('history.today'),
		yesterdayLabel: t('history.yesterday'),
	}),
);
</script>

<style scoped>
.chat-date-divider {
  display: flex;
  justify-content: center;
}

/* date separator, Figma 16181:29533: the chip's sizes and secondary colours, plus a min width */
.chat-date-divider__chip {
  justify-content: center;
  min-width: 40px;
}
</style>
