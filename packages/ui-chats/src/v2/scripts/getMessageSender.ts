import type { ChatHistoryThread, ChatMessage, ChatParticipant } from '../types';
import { isSelfMessage } from './isSelfMessage';

/**
 * Who to name and draw for a message. chat-web-sdk gives a message the server
 * does not have yet (still sending, or failed before it got there) no
 * `sender`: this client is sending it, so the operator's own thread member
 * stands in.
 */
export const getMessageSender = ({
	message,
	thread,
	selfMemberId,
}: {
	message: ChatMessage;
	thread: ChatHistoryThread;
	selfMemberId: string;
}): ChatParticipant | undefined => {
	if (message.sender) return message.sender;
	if (!isSelfMessage(message, thread, selfMemberId)) return undefined;
	return thread.members?.find(({ id }) => id === selfMemberId);
};
