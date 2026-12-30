<template>
  <div class="chat-unread-divider">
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

import { useChatsV2I18n } from '../../../locale/useChatsV2I18n';

const { t } = useChatsV2I18n();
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
