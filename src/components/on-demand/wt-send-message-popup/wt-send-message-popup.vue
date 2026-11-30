<template>
  <wt-popup
    v-bind="$attrs"
    class="wt-send-message-popup"
    overflow
    @close="emit('close')"
  >
    <template #header>
      {{ t('reusable.sendMessage') }}
    </template>

    <template #main>
      <wt-textarea
        v-model:model-value="draft.message"
        :placeholder="t('objects.chat.draftPlaceholder')"
        @enter="sendMessage"
      />
    </template>
    <template #actions>
      <wt-chat-emoji
        filled
        :rounded="false"
        class="wt-send-message-popup__emoji"
        @insert-emoji="insertEmoji"
      />

      <wt-button
        icon="chat-send"
        color="secondary"
        :disabled="!draft.message"
        wide
        @click="sendMessage"
      />
    </template>
  </wt-popup>
</template>

<script setup lang="ts">
import { AgentsAPI, MessagesServiceAPI } from '@webitel/api-services/api';
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useEventBus } from '../../../composables';
import { WtChatEmoji } from '../..';

import WtButton from '../../wt-button/wt-button.vue';
import WtPopup from '../../wt-popup/wt-popup.vue';
import WtTextarea from '../../wt-textarea/wt-textarea.vue';

interface ChatItem {
	id: string;
	protocol: string;
	externalId: string;
	createdAt: string;
	etag: string;
	app: {
		id: string;
		name: string;
	};
	user: {
		id: string;
		name: string;
	};
}

const props = defineProps<{
	chatItem?: ChatItem;
	userId: string;
}>();

const emit = defineEmits([
	'close',
]);
const eventBus = useEventBus();
const { t } = useI18n();

interface MessageDraft {
	gateway: {
		id?: string;
	};
	provider: string;
	message: string;
	agentId: string | null;
}

const generateNewDraft = (): MessageDraft => {
	return {
		gateway: props.chatItem?.app || {},
		provider: props.chatItem?.protocol || '',
		message: '',
		agentId: null,
	};
};

const draft = ref(generateNewDraft());

async function getAgentId(params: Record<string, unknown> = {}) {
	const { items } = await AgentsAPI.getList({
		...params,
		userId: props.userId,
	});
	draft.value.agentId = items[0]?.id;
}

const sendMessage = async () => {
	const response = await MessagesServiceAPI.patch({
		peers: [
			{
				via: draft.value.gateway.id,
				id: props.chatItem?.externalId,
				type: draft.value.provider,
			},
		],
		variables: {
			agentId: draft.value.agentId,
		},
		message: {
			text: draft.value.message,
		},
	});
	if (response.failure) {
		eventBus?.$emit('notification', {
			type: 'error',
			text: response.failure[0].error.message,
		});
	}
	emit('close');
};

const insertEmoji = (emoji: string) => {
	draft.value.message += emoji;
	document.querySelector('textarea')?.focus();
};

onMounted(async () => await getAgentId());
</script>
