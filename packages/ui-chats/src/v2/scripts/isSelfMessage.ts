import { getMessageAuthor, toMessageOwner } from '@webitel/chat-web-sdk';

import type { ChatHistoryThread, ChatMessage } from '../types';

/**
 * Whether the operator using the UI sent this message, or this client is
 * sending it. `toMessageOwner` adds the operator's contact from the thread's
 * members, so a message from a later membership (removed and added again,
 * new member id) is still theirs.
 */
export const isSelfMessage = (
	message: ChatMessage,
	thread: ChatHistoryThread,
	selfMemberId: string,
): boolean =>
	getMessageAuthor(
		toMessageOwner({
			selfMemberId,
			members: thread.members,
		}),
		message,
	) === 'self';
