import { getMessageDelivery } from '@webitel/chat-web-sdk';

import type {
	ChatMessage,
	ChatMessageStatus,
	ChatParticipant,
	ChatReadStates,
	ThreadModel,
} from '../types';
import { isContactCentreSide } from './isContactCentreSide';
import { isSelfMessage } from './isSelfMessage';
import { isSystemMessage } from './isSystemMessage';

/**
 * Every member the thread knows of, by id: its members, and those its read
 * states still carry after they left `thread.members`.
 */
const knownMembers = (thread: ThreadModel) => {
	const members = new Map<string, ChatParticipant>();
	for (const state of thread.readStates ?? []) {
		if (state.member?.id) members.set(state.member.id, state.member);
	}
	for (const member of thread.members ?? []) {
		if (member.id) members.set(member.id, member);
	}
	return members;
};

/**
 * Ticks for the operator's own messages: `sending` / `failed` while this
 * client sends one, then sent / delivered / read against the client's read
 * horizon — the lowest over every client member, so a message counts as read
 * only once all clients have read it. chat-web-sdk's `getMessageDelivery`
 * says which members got and read it; the contact-centre side's own horizons
 * do not count. `null` when no ticks should show.
 */
export const getMessageStatus = (
	message: ChatMessage,
	{
		thread,
		readStates,
		selfMemberId,
	}: {
		thread: ThreadModel;
		readStates: ChatReadStates;
		selfMemberId: string;
	},
): ChatMessageStatus | null => {
	if (message.deleted || isSystemMessage(message)) return null;
	if (!isSelfMessage(message, thread, selfMemberId)) return null;

	const delivery = getMessageDelivery(
		{
			readStates,
			selfMemberId: selfMemberId || undefined,
		},
		message,
	);
	if (delivery.status === 'sending' || delivery.status === 'failed') {
		return delivery.status;
	}

	const members = knownMembers(thread);
	const clientIds = Object.keys(readStates).filter((memberId) => {
		const member = members.get(memberId);
		return member !== undefined && !isContactCentreSide(member);
	});
	if (!clientIds.length) return 'sent';

	const readBy = new Set(delivery.readBy);
	// reading a message implies it was delivered, even if the delivered
	// horizon lags behind
	const deliveredTo = new Set([
		...delivery.deliveredTo,
		...delivery.readBy,
	]);

	if (clientIds.every((memberId) => readBy.has(memberId))) return 'read';
	if (clientIds.every((memberId) => deliveredTo.has(memberId)))
		return 'delivered';
	return 'sent';
};
