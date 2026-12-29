import type { ChatHistoryMessage, ThreadModel } from '../types';
import { resolveMessageAuthor } from './resolveMessageAuthor';

/**
 * Whether the operator using the UI sent this message, or this client is
 * sending it. [Claude] A message's own `author` answers first; without it and
 * without the thread, it is not.
 */
export const isSelfMessage = (
	message: ChatHistoryMessage,
	thread?: ThreadModel,
	selfMemberId?: string,
): boolean => resolveMessageAuthor(message, thread, selfMemberId) === 'self';
