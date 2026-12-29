import { getMessageDelivery, toMessageOwner } from '@webitel/chat-web-sdk';

import type {
	ChatHistoryMessage,
	ChatMessageStatus,
	ChatReadStates,
	ThreadModel,
} from '../types';

/**
 * Ticks for the operator's own messages, by chat-web-sdk's `'every-client'`
 * rule: read once every client read it, the contact centre's own positions
 * aside. `null` when no ticks show: someone else's message, a deleted one, a
 * system notice. [Claude] A message's own `delivery` answers first; without
 * it and without the thread, no ticks.
 */
export const getMessageStatus = (
	message: ChatHistoryMessage,
	{
		thread,
		readStates,
		selfMemberId,
	}: {
		thread?: ThreadModel;
		readStates: ChatReadStates;
		selfMemberId?: string;
	},
): ChatMessageStatus | null => {
	if (message.deleted || message.type === 'system') return null;
	if (message.delivery) {
		return message.delivery.mine ? message.delivery.status : null;
	}
	if (!thread || selfMemberId === undefined) return null;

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
