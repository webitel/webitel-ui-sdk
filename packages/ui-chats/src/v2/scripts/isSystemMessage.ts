import type { ChatMessage } from '../types';

/**
 * A system notice rather than a bubble. Checks `system` too: a REST message
 * whose numeric `type` is missing or unknown converts to `'unknown'`, and it
 * still carries its system payload.
 */
export const isSystemMessage = (message: ChatMessage): boolean =>
	message.type === 'system' || message.system !== undefined;
