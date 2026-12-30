import { uk } from 'date-fns/locale';
import { formatInTimeZone, toDate } from 'date-fns-tz';

import type { FormatDateMode } from '../enums/FormatDateMode/FormatDateMode';

/**
 * Mirrors @webitel/ui-sdk's Userinfo TIMEZONE_STORAGE_KEY constant —
 * duplicated here rather than imported to avoid a circular dependency
 * (api-services must not depend on ui-sdk). Keep the literal in sync with
 * ui-sdk/src/modules/Userinfo/constants/UserSettingsConstants.ts.
 */
const TIMEZONE_STORAGE_KEY = 'user-timezone-setting';

/** The operator's chosen time zone, falling back to the browser's. */
export function getUserTimeZone(): string {
	return (
		localStorage.getItem(TIMEZONE_STORAGE_KEY) ||
		Intl.DateTimeFormat().resolvedOptions().timeZone
	);
}

/** [Claude] Today in the time zone, `YYYY-MM-DD`: `'Europe/Kyiv'` at 23:30 UTC on Oct 5 → `'2026-10-06'`. */
export const getToday = (timeZone: string): string =>
	formatInTimeZone(Date.now(), timeZone, 'yyyy-MM-dd');

// https://date-fns.org/v4.1.0/docs/format
const formatStringMap = {
	date: 'P', // dd.MM.yyyy (13.11.2025)
	time: 'p', // HH:mm (15:53)
	timeSec: 'pp', // HH:mm:ss (15:53:00)
	datetime: 'Ppp', // dd.MM.yyyy, HH:mm:ss (13.11.2025, 15:53:00)
	datetimeShort: 'Pp', // dd.MM.yyyy, HH:mm (13.11.2025, 15:53)
};

function normalizeDate(date: string | number | Date): string | number | Date {
	if (
		typeof date === 'string' &&
		/^\d+$/.test(date) &&
		Number.isNaN(toDate(date).getTime())
	) {
		return +date;
	}
	return date;
}

export function formatDate(
	date: string | number | Date | null | undefined,
	to: (typeof FormatDateMode)[keyof typeof FormatDateMode],
	{
		timezone = undefined,
	}: {
		timezone?: string;
	} = {},
): string {
	if (date === null || date === undefined || date === '') return '';

	const timeZone = timezone ?? getUserTimeZone();

	return formatInTimeZone(normalizeDate(date), timeZone, formatStringMap[to], {
		locale: uk,
	});
}
