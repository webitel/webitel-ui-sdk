<template>
  <controls-group class="screen-sharing-controls-panel">
    <wt-button
      rounded
      contains-icon
      variant="outlined"
      color="secondary"
      :loading="props.screenshotIsLoading"
      :size="buttonSizeMap[size]"
      :icon="screenShotIcon"
      @click="makeScreenshot"
    />

    <wt-button
      rounded
      contains-icon
      variant="outlined"
      color="secondary"
      :loading="props.recordIsLoading"
      :size="buttonSizeMap[size]"
      :icon="recordIcon"
      @click="emit('toggle-record')"
    />

    <wt-button
      icon="sharing-end"
      class="screen-sharing-control-panel__sharing-end"
      color="error"
      variant="outlined"
      :size="buttonSizeMap[size]"
      rounded
      contains-icon
      @click="closeSession"
    />
  </controls-group>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ControlsGroup } from '../../../../../components/wt-vidstack-player/components';
import { ComponentSize } from '../../../../../enums';
import type {
	ScreenSharingSession,
	ScreenshotStatus,
} from '../../../../../modules/CallSession/types';
import WtButton from '../../../../wt-button/wt-button.vue';
import { useVidstackPlayerSize } from '../../../composables/useVidstackPlayerSize';

interface Props {
	session: ScreenSharingSession;
	screenshotStatus: ScreenshotStatus | null;
	screenshotIsLoading: boolean;
	recordIsLoading: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
	'close-session': [];
	'make-screenshot': [];
	'toggle-record': [];
}>();

const { size } = useVidstackPlayerSize();

const recordIcon = computed(() =>
	props.session.recordings ? 'record-stop' : 'record-start',
);

const screenShotIcon = computed(() => {
	switch (props.screenshotStatus) {
		case 'done':
			return 'screenshot-done';
		case 'error':
			return 'screenshot-false';
		default:
			return 'screenshot';
	}
});

const closeSession = () => {
	emit('close-session');
};

const makeScreenshot = () => {
	emit('make-screenshot');
};

const buttonSizeMap: Record<string, ComponentSize> = {
	[ComponentSize.SM]: ComponentSize.SM,
	[ComponentSize.MD]: ComponentSize.MD,
	[ComponentSize.LG]: ComponentSize.MD,
};
</script>

<style scoped >.screen-sharing-controls-panel {
position: relative;
  display: flex;
  justify-content: center;
}</style>

