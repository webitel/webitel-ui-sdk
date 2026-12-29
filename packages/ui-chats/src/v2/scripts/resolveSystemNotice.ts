import { toMemberChange } from '@webitel/chat-web-sdk';

import type {
	ChatHistoryMessage,
	ChatNoticeTone,
	ChatParticipant,
	ThreadModel,
} from '../types';

export interface SystemNoticeDefinition {
	/** relative to the v2 locale namespace */
	textKey: string;
	tone: ChatNoticeTone;
}

/**
 * WS-22 (backend): the only system events are `member_added`, `member_removed`
 * and `transferred`, plus custom flow messages with a free-form `type`, which
 * fall through to the backend's own text below. A chat has no start or end
 * (it lives on), so the backend writes no started / accepted / closed
 * message: `thread_started`, `thread_accepted` and `thread_closed` are
 * unconfirmed guesses that probably never arrive. They stay until the locale
 * keys behind them (`systemNotice.started` / `accepted` / `ended`) can go.
 *
 * TODO(WS-218): BE confirmation pending (question 3): drop the three entries
 * and those locale keys, or keep them.
 */
export const SYSTEM_NOTICES: Record<string, SystemNoticeDefinition> = {
	thread_started: {
		textKey: 'systemNotice.started',
		tone: 'positive',
	},
	member_added: {
		textKey: 'systemNotice.joined',
		tone: 'neutral',
	},
	thread_accepted: {
		textKey: 'systemNotice.accepted',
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
	thread_closed: {
		textKey: 'systemNotice.ended',
		tone: 'negative',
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
 * TODO(WS-218): the metadata has member ids only; ask BE for a name / contact
 * id (question 2) to show "Ann left" for a member the thread no longer lists.
 */
const findActor = (
	message: ChatHistoryMessage,
	thread: ThreadModel | undefined,
): ChatParticipant | undefined => {
	// [Claude] a member change given with the message: the member as it names them
	if (message.memberChange) {
		const { id, name, contact } = message.memberChange.member;
		if (contact) {
			return {
				id,
				contact,
			};
		}
		if (name) {
			return {
				id,
				contact: {
					name,
				},
			};
		}
		return undefined;
	}

	// [Claude] without the thread, there is no one but the sender to name
	if (!thread) return message.sender;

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
	message: ChatHistoryMessage,
	thread?: ThreadModel,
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
