import { afterEach, describe, expect, it } from 'vitest';

import { formatDividerDate, formatMessageTime } from '../formatDate';

const now = new Date(2026, 9, 1, 15).getTime();

// 21:30 UTC on Sep 15 is already 00:30 on Sep 16 in Kyiv (UTC+3)
const lateEveningUtc = Date.UTC(2026, 8, 15, 21, 30);

describe('formatDividerDate', () => {
	it('says Today for today', () => {
		expect(
			formatDividerDate(new Date(2026, 9, 1, 8).getTime(), {
				locale: 'en',
				todayLabel: 'Today',
				yesterdayLabel: 'Yesterday',
				now,
			}),
		).toBe('Today');
	});

	it('says Yesterday for the day before, at any hour', () => {
		for (const hour of [
			0,
			23,
		]) {
			expect(
				formatDividerDate(new Date(2026, 8, 30, hour).getTime(), {
					locale: 'en',
					todayLabel: 'Today',
					yesterdayLabel: 'Yesterday',
					now,
				}),
			).toBe('Yesterday');
		}
	});

	it('names the day before yesterday by its date', () => {
		expect(
			formatDividerDate(new Date(2026, 8, 29, 23, 59).getTime(), {
				locale: 'en',
				todayLabel: 'Today',
				yesterdayLabel: 'Yesterday',
				now,
			}),
		).toBe('September 29');
	});

	it('says Yesterday across the new year', () => {
		expect(
			formatDividerDate(new Date(2025, 11, 31, 22).getTime(), {
				locale: 'en',
				todayLabel: 'Today',
				yesterdayLabel: 'Yesterday',
				now: new Date(2026, 0, 1, 1).getTime(),
			}),
		).toBe('Yesterday');
	});

	it('shows month and day within the current year', () => {
		expect(
			formatDividerDate(new Date(2026, 8, 15, 12).getTime(), {
				locale: 'en',
				todayLabel: 'Today',
				yesterdayLabel: 'Yesterday',
				now,
			}),
		).toBe('September 15');
	});

	it('adds the year for other years', () => {
		expect(
			formatDividerDate(new Date(2025, 8, 15, 12).getTime(), {
				locale: 'en',
				todayLabel: 'Today',
				yesterdayLabel: 'Yesterday',
				now,
			}),
		).toBe('September 15, 2025');
	});

	it('names the day in the given time zone', () => {
		const options = {
			locale: 'en',
			todayLabel: 'Today',
			yesterdayLabel: 'Yesterday',
			now,
		};
		expect(
			formatDividerDate(lateEveningUtc, {
				...options,
				timeZone: 'UTC',
			}),
		).toBe('September 15');
		expect(
			formatDividerDate(lateEveningUtc, {
				...options,
				timeZone: 'Europe/Kyiv',
			}),
		).toBe('September 16');
	});

	// 20:00 UTC on Sep 16 is 23:00 the same day in Kyiv: lateEveningUtc is the day before in UTC, the same day in Kyiv
	it('tells Today from Yesterday in the given time zone', () => {
		const options = {
			locale: 'en',
			todayLabel: 'Today',
			yesterdayLabel: 'Yesterday',
			now: Date.UTC(2026, 8, 16, 20),
		};
		expect(
			formatDividerDate(lateEveningUtc, {
				...options,
				timeZone: 'UTC',
			}),
		).toBe('Yesterday');
		expect(
			formatDividerDate(lateEveningUtc, {
				...options,
				timeZone: 'Europe/Kyiv',
			}),
		).toBe('Today');
	});

	// Kyiv springs forward on Mar 29, 2026: that day is 23 h long, so "now − 24 h" lands two days back
	it('counts calendar days over a DST change', () => {
		const options = {
			locale: 'en',
			todayLabel: 'Today',
			yesterdayLabel: 'Yesterday',
			// 00:30 on Mar 30 in Kyiv (UTC+3)
			now: Date.UTC(2026, 2, 29, 21, 30),
			timeZone: 'Europe/Kyiv',
		};
		// 00:10 on Mar 29 in Kyiv (UTC+2)
		expect(formatDividerDate(Date.UTC(2026, 2, 28, 22, 10), options)).toBe(
			'Yesterday',
		);
		// 23:50 on Mar 28 in Kyiv
		expect(formatDividerDate(Date.UTC(2026, 2, 28, 21, 50), options)).toBe(
			'March 28',
		);
	});

	it('does not throw on app-only locale codes', () => {
		expect(() =>
			formatDividerDate(new Date(2025, 0, 2).getTime(), {
				locale: 'kz',
				todayLabel: 'Бүгін',
				yesterdayLabel: 'Кеше',
				now,
			}),
		).not.toThrow();
	});
});

describe('formatMessageTime', () => {
	afterEach(() => {
		localStorage.removeItem('user-timezone-setting');
	});

	it('is 24-hour HH:mm', () => {
		expect(formatMessageTime(new Date(2026, 9, 1, 9, 5).getTime())).toBe(
			'09:05',
		);
		expect(formatMessageTime(new Date(2026, 9, 1, 22, 40).getTime())).toBe(
			'22:40',
		);
	});

	it('uses the given time zone', () => {
		expect(formatMessageTime(lateEveningUtc, 'UTC')).toBe('21:30');
		expect(formatMessageTime(lateEveningUtc, 'Europe/Kyiv')).toBe('00:30');
	});

	// the same setting the rest of the app formats dates with
	it('defaults to the operator’s time zone setting', () => {
		localStorage.setItem('user-timezone-setting', 'Asia/Tokyo');
		expect(formatMessageTime(lateEveningUtc)).toBe('06:30');
	});
});
