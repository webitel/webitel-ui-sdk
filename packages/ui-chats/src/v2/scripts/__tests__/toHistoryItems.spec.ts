import { describe, expect, it } from 'vitest';

import { toHistoryItems } from '../toHistoryItems';
import { message } from './fixtures';

const at = (y: number, m: number, d: number, h = 12) =>
	String(new Date(y, m, d, h).getTime());

describe('toHistoryItems', () => {
	it('opens each local day with one divider', () => {
		const items = toHistoryItems([
			message({
				createdAt: at(2026, 8, 15, 9),
			}),
			message({
				createdAt: at(2026, 8, 15, 18),
			}),
			message({
				createdAt: at(2026, 8, 16, 9),
			}),
		]);
		expect(items.map((item) => item.kind)).toEqual([
			'divider',
			'message',
			'message',
			'divider',
			'message',
		]);
	});

	it('marks system messages as system rows', () => {
		const items = toHistoryItems([
			message({
				system: {
					type: 'transferred',
				},
			}),
		]);
		expect(items.at(-1)?.kind).toBe('system');
	});

	it('does not open a day for an item without createdAt', () => {
		const items = toHistoryItems([
			message({
				createdAt: undefined,
			}),
			message({
				createdAt: '0',
			}),
		]);
		expect(items.map((item) => item.kind)).toEqual([
			'message',
			'message',
		]);
	});

	it('keys message rows by message id', () => {
		const first = message();
		expect(
			toHistoryItems([
				first,
			]).at(-1)?.key,
		).toBe(first.id);
	});

	it('keeps row keys unique when a day shows up twice out of order', () => {
		const items = toHistoryItems([
			message({
				createdAt: at(2026, 8, 15),
			}),
			message({
				createdAt: at(2026, 8, 16),
			}),
			message({
				createdAt: at(2026, 8, 15, 23),
			}),
		]);
		const keys = items.map((item) => item.key);
		expect(new Set(keys).size).toBe(keys.length);
	});

	// 20:30 and 21:30 UTC fall on one UTC day but straddle midnight in Kyiv (UTC+3)
	it('splits days in the given time zone', () => {
		const messages = [
			message({
				createdAt: String(Date.UTC(2026, 8, 15, 20, 30)),
			}),
			message({
				createdAt: String(Date.UTC(2026, 8, 15, 21, 30)),
			}),
		];
		const dividers = (timeZone: string) =>
			toHistoryItems(messages, {
				timeZone,
			}).filter((item) => item.kind === 'divider').length;

		expect(dividers('UTC')).toBe(1);
		expect(dividers('Europe/Kyiv')).toBe(2);
	});

	describe('the New messages divider', () => {
		it('goes right above the first unread message', () => {
			const messages = [
				message(),
				message(),
				message(),
			];
			const items = toHistoryItems(messages, {
				unreadFromId: messages[1].id,
			});
			expect(items.map((item) => item.kind)).toEqual([
				'divider',
				'message',
				'unread',
				'message',
				'message',
			]);
			expect(items[2].key).toBe(`unread-${messages[1].id}`);
		});

		it('goes under the day divider when the unread message opens a day', () => {
			const messages = [
				message({
					createdAt: at(2026, 8, 15),
				}),
				message({
					createdAt: at(2026, 8, 16),
				}),
			];
			const items = toHistoryItems(messages, {
				unreadFromId: messages[1].id,
			});
			expect(items.map((item) => item.kind)).toEqual([
				'divider',
				'message',
				'divider',
				'unread',
				'message',
			]);
		});

		it('is added for a system message too', () => {
			const messages = [
				message({
					system: {
						type: 'transferred',
					},
				}),
			];
			const items = toHistoryItems(messages, {
				unreadFromId: messages[0].id,
			});
			expect(items.map((item) => item.kind)).toEqual([
				'divider',
				'unread',
				'system',
			]);
		});

		it('is left out for an id not in the messages', () => {
			const items = toHistoryItems(
				[
					message(),
				],
				{
					unreadFromId: 'not-loaded',
				},
			);
			expect(items.some((item) => item.kind === 'unread')).toBe(false);
		});
	});
});
