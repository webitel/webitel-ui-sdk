import { getMessageAuthor } from '@webitel/chat-web-sdk';

import type { ChatMessage, ThreadModel } from '../types';

/**
 * Whether the operator using the UI sent this message, or this client is
 * sending it (not on the server yet, so it has no sender).
 *
 * Member ids are per membership: an operator who is removed and added again
 * gets a new one, while `thread.members` (and so `selfMemberId`) may still
 * hold the old. So an id match is not enough; the stable identity is the
 * contact — same subject from the same issuer as the operator's own member.
 * chat-web-sdk's `getMessageAuthor` applies both, given that contact.
 */
export const isSelfMessage = (
	message: ChatMessage,
	thread: ThreadModel,
	selfMemberId: string,
): boolean => {
	const selfContact = selfMemberId
		? thread.members?.find((member) => member.id === selfMemberId)?.contact
		: undefined;

	return (
		getMessageAuthor(
			{
				selfMemberId: selfMemberId || undefined,
				self: selfContact?.sub
					? {
							sub: selfContact.sub,
							iss: selfContact.iss,
						}
					: undefined,
			},
			message,
		) === 'self'
	);
};
