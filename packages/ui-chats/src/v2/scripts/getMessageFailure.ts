import {
	type ChatMessageFailure,
	ChatMessageFailureCode,
} from '@webitel/chat-web-sdk';

import type { ChatMessage } from '../types';

const FAILURE_CODES: ReadonlySet<string> = new Set(
	Object.values(ChatMessageFailureCode),
);

/**
 * The failure of a message whose status is `failed`, as chat-web-sdk reports
 * it. A missing failure or a code this build has no text for (a newer SDK)
 * reads as `send_failed`.
 */
export const getMessageFailure = (message: ChatMessage): ChatMessageFailure => {
	const { failure } = message;
	return {
		code:
			failure && FAILURE_CODES.has(failure.code)
				? failure.code
				: ChatMessageFailureCode.SendFailed,
		message: failure?.message || undefined,
	};
};
