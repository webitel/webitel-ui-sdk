<template>
  <wt-scheduler-agent
    :agent="agent"
    :can-delete="canDelete"
  />
  <wt-intersection-observer
    v-if="canLoadMore"
    @next="emit('loadMore')"
  />
</template>

<script setup lang="ts">
import type { WfmLookupEntity } from '@webitel/api-services/gen/models';

import WtIntersectionObserver from '../../../../../components/wt-intersection-observer/wt-intersection-observer.vue';
import WtSchedulerAgent from '../../wt-scheduler-agent.vue';

defineProps<{
	agent: WfmLookupEntity;
	canDelete?: boolean;
	/** [Claude] The last loaded agent while there is another page. */
	canLoadMore?: boolean;
}>();

const emit = defineEmits<{
	loadMore: [];
}>();
</script>
