<script setup>
import { provide, ref } from 'vue';

import { VideoCallControlsPanel } from '../../../../../../../../src/components/wt-vidstack-player/components';
import { VideoCallAction } from '../../../../../../../../src/modules/CallSession/modules/VideoCall/enums/VideoCallAction.enum';

provide('size', {
	size: 'md',
});

const actions = [
	VideoCallAction.Mic,
	VideoCallAction.Video,
	VideoCallAction.Settings,
	VideoCallAction.Chat,
	VideoCallAction.Hangup,
];

const micAccessed = ref(false);
const videoAccessed = ref(false);
</script>

<template>
  <div style="display: flex; gap: 16px; margin-bottom: 16px">
    <label><input v-model="micAccessed" type="checkbox" /> mic accessed</label>
    <label><input v-model="videoAccessed" type="checkbox" /> video accessed</label>
  </div>

  <video-call-controls-panel
    :actions="actions"
    :mic:accessed="micAccessed"
    :video:accessed="videoAccessed"
  />
</template>
