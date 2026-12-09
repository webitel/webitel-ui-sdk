import type { ChatMessage, ThreadModel } from '../types';
import { isContactCentreSide } from './isContactCentreSide';
import { isSelfMessage } from './isSelfMessage';

/**
 * A thread with no client in it: every member is an operator or a bot, as in
 * a chat between colleagues. A thread whose members are not known is not
 * taken for one.
 */
export const isInternalThread = (thread: ThreadModel): boolean => {
	const members = thread.members ?? [];

	return members.length > 0 && members.every(isContactCentreSide);
};

/**
 * Which side of the history a message sits on. With a client in the thread,
 * everyone who speaks for the contact centre (operators, bots) shares the
 * operator's side against the client. Between colleagues there is no such
 * opposition, so only the operator using the UI sits on it. A message this
 * client is still sending has no sender yet, and is the operator's either way.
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
	(!isInternalThread(thread) && isContactCentreSide(message.sender));
