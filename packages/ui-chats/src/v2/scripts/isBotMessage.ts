import { getMessageAuthor, toMessageOwner } from '@webitel/chat-web-sdk';

import type { ChatHistoryThread, ChatMessage } from '../types';

/**
 * Whether a bot sent this message, by the SDK's rule for who a message is
 * from: never the operator's own message, never a system one.
 */
export const isBotMessage = ({
	message,
	thread,
	selfMemberId,
}: {
	message: ChatMessage;
	thread: ChatHistoryThread;
	selfMemberId: string;
}): boolean =>
	getMessageAuthor(
		toMessageOwner({
			selfMemberId,
			members: thread.members,
		}),
		message,
	) === 'bot';
