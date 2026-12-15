import type { ChatMessage } from '../types';

/**
 * Why the server would not send a message, as chat-web-sdk reports it.
 * TODO(chat-web-sdk > 0.0.28): the SDK adds `ChatMessage.failure` with these
 * types; import them from there and read `message.failure` directly.
 */
export type ChatMessageFailureCode =
	| 'file_too_large'
	| 'file_unavailable'
	| 'unsupported_media'
	| 'recipient_unavailable'
	| 'channel_unavailable'
	| 'send_failed';

export interface ChatMessageFailure {
	readonly code: ChatMessageFailureCode;
	/** the channel's own words: for a tooltip, never the main text */
	readonly message?: string;
}

type MessageWithFailure = ChatMessage & {
	readonly failure?: ChatMessageFailure;
};

const FAILURE_CODES: ReadonlySet<string> = new Set<ChatMessageFailureCode>([
	'file_too_large',
	'file_unavailable',
	'unsupported_media',
	'recipient_unavailable',
	'channel_unavailable',
	'send_failed',
]);

/**
 * The failure of a message whose status is `failed`. A missing failure (a
 * send this client gave up on) or a code this build does not know reads as
 * `send_failed`.
 */
export const getMessageFailure = (message: ChatMessage): ChatMessageFailure => {
	const { failure } = message as MessageWithFailure;
	return {
		code:
			failure && FAILURE_CODES.has(failure.code) ? failure.code : 'send_failed',
		message: failure?.message || undefined,
	};
};
