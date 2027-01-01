import { toMemberChange } from '@webitel/chat-web-sdk';

import type {
	ChatHistoryThread,
	ChatMessage,
	ChatNoticeTone,
	ChatParticipant,
} from '../types';

export interface SystemNoticeDefinition {
	/** relative to the v2 locale namespace */
	textKey: string;
	tone: ChatNoticeTone;
}

/**
 * The backend's system events (WS-218): any other `type`, a flow's own
 * included, falls through to the backend's text below.
 */
export const SYSTEM_NOTICES: Record<string, SystemNoticeDefinition> = {
	member_added: {
		textKey: 'systemNotice.joined',
		tone: 'neutral',
	},
	transferred: {
		textKey: 'systemNotice.transferred',
		tone: 'neutral',
	},
	member_removed: {
		textKey: 'systemNotice.left',
		tone: 'neutral',
	},
};

export interface ResolvedSystemNotice {
	/** null when `fallbackText` should be shown instead */
	textKey: string | null;
	/** the backend's own text, for types the table does not know */
	fallbackText: string | null;
	tone: ChatNoticeTone;
	actor: ChatParticipant | undefined;
}

/**
 * The member a notice is about. When its metadata names one, the member
 * chat-web-sdk's `toMemberChange` reads (who joined, who left, who took a
 * transfer over), with the contact it found; nobody when it found none, so
 * whoever made the change is not credited with it. Any other notice is
 * about its sender.
 *
 * TODO(WS-263): a member the thread no longer lists is nameless; its
 * `…_member_contact_id` metadata names it via `GET /v1/contacts?ids=`.
 */
const findActor = (
	message: ChatMessage,
	thread: ChatHistoryThread,
): ChatParticipant | undefined => {
	const members = thread.members ?? [];
	const change = toMemberChange(message, {
		members,
	});
	const { id: memberId, contact } = change?.member ?? {};
	if (memberId) {
		return contact
			? {
					id: memberId,
					contact,
				}
			: undefined;
	}

	const senderId = message.sender?.id;
	// a sender who has left is no longer in thread.members; their own
	// contact still carries the name
	return (
		(senderId && members.find((member) => member.id === senderId)) ||
		message.sender
	);
};

export const resolveSystemNotice = (
	message: ChatMessage,
	thread: ChatHistoryThread,
): ResolvedSystemNotice => {
	const type = message.system?.type;
	const definition = type ? SYSTEM_NOTICES[type] : undefined;
	const actor = findActor(message, thread);

	if (definition) {
		return {
			textKey: definition.textKey,
			fallbackText: null,
			tone: definition.tone,
			actor,
		};
	}

	return {
		textKey: message.body ? null : 'systemNotice.unknown',
		fallbackText: message.body || null,
		tone: 'neutral',
		actor,
	};
};

/** Display name, or '' when the participant carries none. */
export const participantName = (member: ChatParticipant | undefined): string =>
	member?.contact?.name || member?.contact?.username || '';
