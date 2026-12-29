import { isContactCentreMember, isInternalThread } from '@webitel/chat-web-sdk';

import type { ChatHistoryMessage, ThreadModel } from '../types';
import { isSelfMessage } from './isSelfMessage';

/**
 * Which side of the history a message sits on. With a client in the thread,
 * everyone who speaks for the contact centre (operators, bots) shares the
 * operator's side against the client. Between colleagues there is no such
 * opposition, so only the operator using the UI sits on it.
 *
 * [Claude] Without the thread (a message carrying its own `author`), only
 * `self` sits on that side.
 */
export const isOutgoingMessage = ({
	message,
	thread,
	selfMemberId,
}: {
	message: ChatHistoryMessage;
	thread?: ThreadModel;
	selfMemberId?: string;
}): boolean => {
	if (!thread || selfMemberId === undefined) return message.author === 'self';
	return (
		isSelfMessage(message, thread, selfMemberId) ||
		(!isInternalThread(thread.members) && isContactCentreMember(message.sender))
	);
};
