import { getMessageDelivery, toMessageOwner } from '@webitel/chat-web-sdk';

import type {
	ChatMessage,
	ChatMessageStatus,
	ChatReadStates,
	ThreadModel,
} from '../types';

/**
 * Ticks for the operator's own messages, by chat-web-sdk's `'every-client'`
 * rule: read once every client read it, the contact centre's own positions
 * aside. `null` when no ticks show: someone else's message, a deleted one, a
 * system notice.
 */
export const getMessageStatus = (
	message: ChatMessage,
	{
		thread,
		readStates,
		selfMemberId,
	}: {
		thread: ThreadModel;
		readStates: ChatReadStates;
		selfMemberId: string;
	},
): ChatMessageStatus | null => {
	if (message.deleted || message.type === 'system') return null;

	const delivery = getMessageDelivery(
		{
			readStates,
			...toMessageOwner({
				selfMemberId,
				members: thread.members,
			}),
		},
		message,
		{
			rule: 'every-client',
			thread,
		},
	);
	return delivery.mine ? delivery.status : null;
};
