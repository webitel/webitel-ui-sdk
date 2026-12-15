import type {
	SchedulerDate,
	SchedulerTimeline,
} from '../types/scheduler.types';

const MINUTES_IN_HOUR = 60;
const MINUTES_IN_DAY = 24 * MINUTES_IN_HOUR;

/**
 * [Claude] A date of the WFM API (00:00 UTC of the day, epoch milliseconds, number or int64 string)
 * to the `YYYY-MM-DD` of QCalendar. Read in UTC on purpose: the local zone would shift the day.
 */
export const toSchedulerDate = (
	utcMs: number | string | undefined | null,
): SchedulerDate | undefined => {
	if (utcMs === undefined || utcMs === null || utcMs === '') return undefined;
	const value = Number(utcMs);
	if (!Number.isFinite(value)) return undefined;
	return new Date(value).toISOString().slice(0, 10);
};

/**
 * [Claude] The hours of the Day view for a time scale in minutes from midnight. Both absent mean
 * 24 hours; `to` before `from` crosses midnight. A scale that does not start or end on a full
 * hour is widened to the hours around it.
 * `start` is the first hour, `count` the number of hourly columns.
 */
export const getTimelineHours = ({
	from,
	to,
}: SchedulerTimeline = {}): {
	start: number;
	count: number;
} => {
	const start = from ?? 0;
	let end = to ?? MINUTES_IN_DAY;
	if (end <= start) end += MINUTES_IN_DAY;

	const firstHour = Math.floor(start / MINUTES_IN_HOUR);
	const lastHour = Math.ceil(end / MINUTES_IN_HOUR);

	return {
		start: firstHour,
		count: lastHour - firstHour,
	};
};
