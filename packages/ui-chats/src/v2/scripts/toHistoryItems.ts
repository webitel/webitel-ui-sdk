import { getUserTimeZone } from '@webitel/api-services/utils';
import type { ChatMessage } from '../types';

import { isSameDayInZone } from './formatDate';

export type ChatHistoryItem =
	| {
			kind: 'divider';
			key: string;
			/** timestamp of the first item of that day */
			date: number;
	  }
	| {
			/** the "New messages" divider, above the first unread message */
			kind: 'unread';
			key: string;
	  }
	| {
			kind: 'message' | 'system';
			key: string;
			message: ChatMessage;
	  };

/**
 * Messages (oldest → newest) as render rows, with a divider before the first
 * item of each calendar day in `timeZone` (the operator's setting by default).
 * Items without a usable `createdAt` never open a new day. With `unreadFromId`,
 * the "New messages" divider goes right above that message (under its day's
 * divider); an id not in `messages` adds none.
 */
export const toHistoryItems = (
	messages: readonly ChatMessage[],
	{
		timeZone = getUserTimeZone(),
		unreadFromId,
	}: {
		timeZone?: string;
		unreadFromId?: string;
	} = {},
): ChatHistoryItem[] => {
	const items: ChatHistoryItem[] = [];
	// timestamp of the item that opened the current day
	let currentDayStart: number | null = null;

	for (const message of messages) {
		const { createdAt: timestamp } = message;

		if (timestamp > 0) {
			if (
				currentDayStart === null ||
				!isSameDayInZone(currentDayStart, timestamp, timeZone)
			) {
				items.push({
					kind: 'divider',
					// keyed by the day's first message: a day can recur out of order
					key: `divider-${message.id}`,
					date: timestamp,
				});
				currentDayStart = timestamp;
			}
		}

		if (message.id === unreadFromId) {
			items.push({
				kind: 'unread',
				// keyed by the anchor: a new one is a new divider, seen afresh
				key: `unread-${message.id}`,
			});
		}

		items.push({
			kind: message.type === 'system' ? 'system' : 'message',
			key: message.id,
			message,
		});
	}

	return items;
};
