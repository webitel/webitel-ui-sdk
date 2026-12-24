import { isContactCentreMember, isInternalThread } from '@webitel/chat-web-sdk';

import type { ChatMessage, ThreadModel } from '../types';
import { isSelfMessage } from './isSelfMessage';

/**
 * Which side of the history a message sits on. With a client in the thread,
 * everyone who speaks for the contact centre (operators, bots) shares the
 * operator's side against the client. Between colleagues there is no such
 * opposition, so only the operator using the UI sits on it.
 */
export const isOutgoingMessage = ({
	message,
	thread,
	selfMemberId,
}: {
	message: ChatMessage;
	thread: ThreadModel;
	selfMemberId: string;
}): boolean =>
	isSelfMessage(message, thread, selfMemberId) ||
	(!isInternalThread(thread.members) && isContactCentreMember(message.sender));
