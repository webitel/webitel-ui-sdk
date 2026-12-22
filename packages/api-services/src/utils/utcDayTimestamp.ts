import { format } from 'date-fns';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

/**
 * [Claude] The backend's day → `YYYY-MM-DD`: `'1791244800000'` → `'2026-10-06'`, none → `''`.
 * The backend sends a day (`date`, `absentAt`, `startDateAt`…) as 00:00 UTC of it in epoch ms, so its UTC day is the day itself.
 */
export const utcDayTimestampToIsoDay = (timestamp?: string): string =>
	timestamp ? formatInTimeZone(Number(timestamp), 'UTC', 'yyyy-MM-dd') : '';

/**
 * [Claude] A day → the format the backend needs for a day (`date.from`, `date.to`, `absentAt`…): 00:00 UTC of it in epoch ms.
 * `new Date(2026, 9, 6, 23, 59)` → `'1791244800000'`: the time is dropped, so the period's end (23:59) gives its day,
 * and the local time zone does not shift it to the day before.
 */
export const dateToUtcDayTimestamp = (day: Date): string =>
	String(fromZonedTime(format(day, 'yyyy-MM-dd'), 'UTC').getTime());
