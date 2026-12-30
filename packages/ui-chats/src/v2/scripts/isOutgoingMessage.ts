import { isContactCentreMember, isInternalThread } from '@webitel/chat-web-sdk';

import {
	type ChatHistoryThread,
	type ChatMessage,
	ChatPerspective,
} from '../types';
import { isSelfMessage } from './isSelfMessage';

/**
 * Which side of the history a message sits on. With a client in the thread,
 * everyone who speaks for the contact centre (operators, bots) shares the
 * operator's side against the client. Between colleagues there is no such
 * opposition, so only the operator using the UI sits on it.
 * [Claude] From a client's perspective only their own messages sit on it.
 */
export const isOutgoingMessage = ({
	message,
	thread,
	selfMemberId,
	perspective = ChatPerspective.ContactCentre,
}: {
	message: ChatMessage;
	thread: ChatHistoryThread;
	selfMemberId: string;
	perspective?: ChatPerspective;
}): boolean =>
	isSelfMessage(message, thread, selfMemberId) ||
	(perspective === ChatPerspective.ContactCentre &&
		!isInternalThread(thread.members) &&
		isContactCentreMember(message.sender));
