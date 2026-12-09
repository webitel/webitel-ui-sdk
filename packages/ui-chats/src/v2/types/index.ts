import type {
	ChatMessage,
	ChatMessageDocument,
	ChatMessageImage,
	MessageDeliveryStatus,
	ThreadMemberReadState,
	ThreadModel,
} from '@webitel/chat-web-sdk';

/**
 * A message as the history renders it: chat-web-sdk's `ChatMessage`, the same
 * shape whether it came from history or the socket (times and `seq` as
 * numbers, `type` as a string, `sender` as a peer). A thread timeline keeps
 * them; `toChatMessage` turns a REST or socket message into one.
 */
export type { ChatMessage, ThreadModel };

export const ChatThreadMode = {
	/** offered to the operator, not accepted yet: no composer, waiting line */
	Awaiting: 'awaiting',
	Active: 'active',
	/** closed or otherwise not writable: no composer */
	Readonly: 'readonly',
} as const;

export type ChatThreadMode =
	(typeof ChatThreadMode)[keyof typeof ChatThreadMode];

export const ChatComposerAction = {
	Attach: 'attach',
	Emoji: 'emoji',
	Send: 'send',
} as const;

export type ChatComposerAction =
	(typeof ChatComposerAction)[keyof typeof ChatComposerAction];

/** Ticks on the operator's own message; `sending` / `failed` come from this client. */
export type ChatMessageStatus = MessageDeliveryStatus;

/** How far each member has received and read the thread, by member id. */
export type ChatReadStates = Readonly<Record<string, ThreadMemberReadState>>;

export type ChatNoticeTone = 'positive' | 'neutral' | 'negative';

/**
 * A thread member: a message's `sender` (a socket peer) or one of
 * `thread.members` (a REST member). Both carry `id` and `contact`.
 */
export type ChatParticipant =
	| NonNullable<ChatMessage['sender']>
	| NonNullable<ThreadModel['members']>[number];

/**
 * `width` / `height` reserve the image's box before it loads. REST history
 * has them; chat-web-sdk's `ChatMessage` does not carry them through yet.
 */
export type ChatImage = ChatMessageImage & {
	readonly width?: number;
	readonly height?: number;
};

export type ChatDocument = ChatMessageDocument;

export type ResolveAvatarUrl = (member: ChatParticipant) => string | undefined;

export type ChatSendHandler = (text: string) => Promise<unknown>;

export type ChatAttachHandler = (files: File[]) => Promise<unknown>;

export type ChatLoadMoreHandler = () => Promise<unknown>;

export interface ChatComposerSlotProps {
	/** inserts at the cursor (or appends) and updates the draft */
	insertText: (text: string) => void;
	focus: () => void;
	disabled: boolean;
}

export interface ChatHistoryProps {
	/** its members name the authors and tell the client from the contact centre */
	thread: ThreadModel;
	/** oldest → newest; current and earlier sessions */
	messages: readonly ChatMessage[];
	/** thread-member id of the operator using the UI */
	selfMemberId: string;
	/**
	 * Members' read horizons, as a thread timeline keeps them live
	 * (`snapshot.readStates`). Omit to read them from `thread.readStates`.
	 */
	readStates?: ChatReadStates;
	mode?: ChatThreadMode;
	hasMore?: boolean;
	onLoadMore?: ChatLoadMoreHandler;
	resolveAvatarUrl?: ResolveAvatarUrl;
}

export interface ChatComposerProps {
	onSend?: ChatSendHandler;
	onAttach?: ChatAttachHandler;
	actions?: ChatComposerAction[];
	submitOnEnter?: boolean;
	disabled?: boolean;
}

export interface ChatThreadProps extends ChatHistoryProps, ChatComposerProps {
	/** controlled draft (v-model:draft); omit to let the composer own it */
	draft?: string;
}
