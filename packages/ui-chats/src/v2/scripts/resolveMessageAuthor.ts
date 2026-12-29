import {
	getMessageAuthor,
	type MessageAuthor,
	toMessageOwner,
} from '@webitel/chat-web-sdk';

import type { ChatHistoryMessage, ThreadModel } from '../types';

/**
 * [Claude] Who a message is from: its own `author` when its source gave one;
 * otherwise chat-web-sdk's answer for the operator using the UI, which needs
 * the thread and their member id (`undefined` without them).
 * `toMessageOwner` adds the operator's contact from the thread's members, so
 * a message from a later membership (removed and added again, new member id)
 * is still theirs.
 */
export const resolveMessageAuthor = (
	message: ChatHistoryMessage,
	thread: ThreadModel | undefined,
	selfMemberId: string | undefined,
): MessageAuthor | undefined => {
	if (message.author !== undefined) return message.author;
	if (!thread || selfMemberId === undefined) return undefined;
	return getMessageAuthor(
		toMessageOwner({
			selfMemberId,
			members: thread.members,
		}),
		message,
	);
};
