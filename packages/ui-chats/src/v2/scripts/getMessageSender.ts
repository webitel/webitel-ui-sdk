import type {
	ChatHistoryMessage,
	ChatParticipant,
	ThreadModel,
} from '../types';
import { isSelfMessage } from './isSelfMessage';

/**
 * Who to name and draw for a message. chat-web-sdk gives a message the server
 * does not have yet (still sending, or failed before it got there) no
 * `sender`: this client is sending it, so the operator's own thread member
 * stands in. [Claude] Without the thread there is no one to stand in: no name
 * or picture.
 */
export const getMessageSender = ({
	message,
	thread,
	selfMemberId,
}: {
	message: ChatHistoryMessage;
	thread?: ThreadModel;
	selfMemberId?: string;
}): ChatParticipant | undefined => {
	if (message.sender) return message.sender;
	if (!thread || selfMemberId === undefined) return undefined;
	if (!isSelfMessage(message, thread, selfMemberId)) return undefined;
	return thread.members?.find(({ id }) => id === selfMemberId);
};
