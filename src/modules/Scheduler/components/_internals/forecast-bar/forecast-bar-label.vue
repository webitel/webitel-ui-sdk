<template>
  <!-- [Claude] Figma "Forecast Bar Label": "Forecast" and the chevron that collapses the row. -->
  <div class="forecast-bar-label">
    <span class="typo-body-2-bold">
      {{ t('webitelUI.scheduler.forecast.title') }}
    </span>
    <wt-icon-btn
      :icon="collapsed ? 'arrow-right' : 'arrow-down'"
      size="sm"
      @click="collapsed = !collapsed"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

const collapsed = defineModel<boolean>('collapsed', {
	default: false,
});

const { t } = useI18n();
</script>

<style scoped>
.forecast-bar-label {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--spacing-xs);
  padding: var(--spacing-xs);
}
</style>
