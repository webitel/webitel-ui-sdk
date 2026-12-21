import type { PluralForms } from './useChatsV2I18n';

const en = {
	composer: {
		placeholder: 'Write a message...',
		attach: 'Attach files',
		emoji: 'Emoji',
		send: 'Send',
	},
	attach: {
		photoVideo: 'Photo/video',
		selected: 'Selected files ({count})',
		captionPlaceholder: 'Add a caption',
		mediaCaptionPlaceholder: 'Caption (optional)',
	},
	history: {
		today: 'Today',
		waitingForOperator: 'Waiting for operator to accept…',
		deletedMessage: 'Message deleted',
		unsupportedMessage: 'Unsupported message',
		download: 'Download',
		openImage: 'Open image',
		edited: 'edited',
		failure: {
			file_too_large: 'File exceeds channel limit',
			file_unavailable: 'File is unavailable',
			unsupported_media: 'Unsupported file format',
			recipient_unavailable: 'Recipient is unreachable',
			channel_unavailable: 'Channel unavailable, try again later',
			send_failed: 'Not sent',
		},
		/** the card of a file that was not sent (`send_failed`), with no Retry */
		fileSendError: 'Error sending file',
		/** the same, with Retry next to it */
		fileSendErrorRetry: 'Error sending file. Please try again',
		/** a not-sent message with 2+ attachments: `send_failed` */
		filesNotSent: {
			one: '{count} file not sent',
			other: '{count} files not sent',
		} as PluralForms,
		retry: 'Retry',
	},
	systemNotice: {
		started: 'Chat started by {actor}',
		joined: '{actor} joined the chat',
		accepted: '{actor} accepted the chat',
		transferred: '{actor} transferred the chat',
		left: '{actor} left the chat',
		ended: 'Chat ended by {actor}',
		unknown: 'System event',
		system: 'system',
	},
};

export type ChatsV2Locale = typeof en;

export default en;
