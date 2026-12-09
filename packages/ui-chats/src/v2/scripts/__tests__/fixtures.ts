import type { ChatMessage, ChatParticipant, ThreadModel } from '../../types';

type Peer = NonNullable<ChatMessage['sender']>;

const peer = (id: string, contact: Peer['contact']): Peer => ({
	id,
	contact,
	role: 'ROLE_MEMBER',
});

export const operator = peer('m-operator', {
	name: 'Alina Timoshenko',
	type: 'webitel',
});
export const colleague = peer('m-colleague', {
	name: 'Oleh Bondar',
	type: 'webitel',
});
export const bot = peer('m-bot', {
	name: 'Helper',
	type: 'webchat',
	isBot: true,
});
export const client = peer('m-client', {
	name: 'Emily Johnson',
	type: 'telegram',
});

/**
 * What a test gives: a `ChatMessage`, but `seq` / `createdAt` may come as the
 * REST strings they are read from, and a `system` part makes it a system
 * message.
 */
export type MessageInput = Omit<
	Partial<ChatMessage>,
	'seq' | 'createdAt' | 'sender'
> & {
	seq?: number | string | null;
	createdAt?: number | string | null;
	sender?: ChatParticipant;
};

const asNumber = (value: number | string | null | undefined) =>
	value === undefined || value === null || value === ''
		? undefined
		: Number(value);

let seq = 0;
export const message = (overrides: MessageInput = {}): ChatMessage => {
	seq += 1;
	const { seq: givenSeq, createdAt, sender, ...rest } = overrides;
	return {
		id: `msg-${seq}`,
		threadId: 'thread-1',
		type: rest.system ? 'system' : 'text',
		body: `text ${seq}`,
		...rest,
		seq: 'seq' in overrides ? asNumber(givenSeq) : seq,
		createdAt:
			'createdAt' in overrides
				? (asNumber(createdAt) ?? 0)
				: Date.UTC(2026, 8, 15, 10, 0) + seq * 60_000,
		sender: ('sender' in overrides ? sender : client) as Peer | undefined,
	};
};

/** Members and read states as loose as the REST thread carries them. */
export type ThreadInput = Omit<
	Partial<ThreadModel>,
	'members' | 'readStates'
> & {
	members?: ChatParticipant[];
	readStates?: {
		memberId?: string;
		member?: ChatParticipant;
		readUpToSeq?: string;
		deliveredUpToSeq?: string;
	}[];
};

export const thread = (overrides: ThreadInput = {}): ThreadModel =>
	({
		id: 'thread-1',
		members: [
			operator,
			client,
		],
		readStates: [],
		...overrides,
	}) as ThreadModel;
