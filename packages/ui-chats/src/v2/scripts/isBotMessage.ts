import type { ChatHistoryMessage, ThreadModel } from '../types';
import { resolveMessageAuthor } from './resolveMessageAuthor';

/**
 * Whether a bot sent this message, by the SDK's rule for who a message is
 * from: never the operator's own message, never a system one. [Claude] A
 * message's own `author` answers first; without it and without the thread,
 * it is not.
 */
export const isBotMessage = ({
	message,
	thread,
	selfMemberId,
}: {
	message: ChatHistoryMessage;
	thread?: ThreadModel;
	selfMemberId?: string;
}): boolean => resolveMessageAuthor(message, thread, selfMemberId) === 'bot';
