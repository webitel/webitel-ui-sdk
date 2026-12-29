import type {
	ChatMemberChange,
	ChatMessage,
	ChatMessageDocument,
	ChatMessageImage,
	MessageAuthor,
	MessageDelivery,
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

/**
 * [Claude] A `ChatMessage` that may already carry how it reads to the one
 * viewing the history. A field that is present wins over v2's own answer,
 * which needs `thread` and `selfMemberId`.
 */
export type ChatHistoryMessage = ChatMessage &
	Partial<{
		/** [Claude] who sent it, from the viewer's side; `self` is the viewer's own */
		author: MessageAuthor;
		/** [Claude] its ticks, shown only when `mine` */
		delivery: MessageDelivery;
		/** [Claude] who joined or left, for a membership system message */
		memberChange: ChatMemberChange;
	}>;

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

/**
 * Delivery of the operator's own message: `sending` shows a clock, `sent`
 * nothing, `delivered` one tick, `read` two; `failed` swaps the time and
 * ticks for the error and Retry.
 */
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

/** `width` / `height`, when known, reserve the image's box before it loads. */
export type ChatImage = ChatMessageImage;

export type ChatDocument = ChatMessageDocument;

export type ResolveAvatarUrl = (member: ChatParticipant) => string | undefined;

export type ChatSendHandler = (text: string) => Promise<unknown>;

/**
 * Which picker the paperclip menu opened: `media` ("Photo/video") takes
 * images and videos, `files` ("File") takes anything.
 */
export type AttachKind = 'media' | 'files';

/**
 * Sends what the operator picked and confirmed in the "Attach files" modal,
 * with the caption as the message text (empty when none). While the promise
 * is pending the composer keeps the field editable but holds Send,
 * Enter-to-send and the paperclip, so messages go out in order.
 */
export type ChatAttachHandler = (payload: {
	files: File[];
	caption: string;
}) => Promise<void>;

export type ChatLoadMoreHandler = () => Promise<unknown>;

/**
 * Sends a failed message again; the app calls the thread timeline's `retry`.
 * Takes an object so later options (an abort signal, say) stay additive.
 */
export type ChatRetryHandler = (retry: {
	message: ChatMessage;
}) => Promise<unknown>;

export interface ChatComposerSlotProps {
	/** inserts at the cursor (or appends) and updates the draft */
	insertText: (text: string) => void;
	focus: () => void;
	/** empties the draft, keeping the focus where it is */
	clear: () => void;
	/** the field is disabled: the composer is, or a text send is in flight */
	disabled: boolean;
	/**
	 * an `onAttach` is pending: the field stays editable, but anything that
	 * sends should wait, so text does not overtake the files
	 */
	attaching: boolean;
}

/**
 * [Claude] Where the history's chat comes from: the thread with the operator
 * using the UI, or, when the messages carry their own `author`, `delivery`
 * and `memberChange`, only its id. One of the two is required: it keys the
 * scroll state and the composer per chat.
 */
export type ChatHistorySource =
	| {
			/** its members name the authors and tell the client from the contact centre */
			thread: ThreadModel;
			/** thread-member id of the operator using the UI */
			selfMemberId: string;
			threadId?: never;
	  }
	| {
			thread?: never;
			selfMemberId?: never;
			/** [Claude] the chat's id */
			threadId: string;
	  };

export type ChatHistoryProps = ChatHistorySource & {
	/** oldest → newest; current and earlier sessions */
	messages: readonly ChatHistoryMessage[];
	/**
	 * Members' read horizons, as a thread timeline keeps them live
	 * (`snapshot.readStates`). Omit to read them from `thread.readStates`.
	 */
	readStates?: ChatReadStates;
	mode?: ChatThreadMode;
	hasMore?: boolean;
	onLoadMore?: ChatLoadMoreHandler;
	/**
	 * Shows Retry on the operator's own failed messages, in `active` mode only.
	 * Retry stays disabled while the promise is pending; a rejection enables it
	 * again and propagates to the app.
	 */
	onRetry?: ChatRetryHandler;
	resolveAvatarUrl?: ResolveAvatarUrl;
	/**
	 * [Claude] IANA zone the day dividers and message times are in, e.g. the
	 * user's setting. Default: the browser's.
	 */
	timeZone?: string;
};

export interface ChatComposerProps {
	onSend?: ChatSendHandler;
	onAttach?: ChatAttachHandler;
	actions?: ChatComposerAction[];
	submitOnEnter?: boolean;
	disabled?: boolean;
}

export type ChatThreadProps = ChatHistoryProps &
	ChatComposerProps & {
		/** controlled draft (v-model:draft); omit to let the composer own it */
		draft?: string;
	};
