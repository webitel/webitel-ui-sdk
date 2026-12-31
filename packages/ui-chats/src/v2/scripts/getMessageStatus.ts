import { getMessageDelivery, toMessageOwner } from '@webitel/chat-web-sdk';

import {
	type ChatHistoryThread,
	type ChatMessage,
	type ChatMessageStatus,
	ChatPerspective,
	type ChatReadStates,
} from '../types';

/**
 * Ticks for the operator's own messages, by chat-web-sdk's `'every-client'`
 * rule: read once every client read it, the contact centre's own positions
 * aside. `null` when no ticks show: someone else's message, a deleted one, a
 * system notice.
 * [Claude] From a client's perspective, by the SDK's default `'any-member'`
 * rule: read once anyone else read it.
 */
export const getMessageStatus = (
	message: ChatMessage,
	{
		thread,
		readStates,
		selfMemberId,
		perspective = ChatPerspective.ContactCentre,
	}: {
		thread: ChatHistoryThread;
		readStates: ChatReadStates;
		selfMemberId: string;
		perspective?: ChatPerspective;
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
		perspective === ChatPerspective.Client
			? undefined
			: {
					rule: 'every-client',
					thread,
				},
	);
	return delivery.mine ? delivery.status : null;
};
