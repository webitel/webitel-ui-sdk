import {
	addDays,
	addMonths,
	addWeeks,
	differenceInCalendarDays,
	endOfDay,
	endOfMonth,
	endOfWeek,
	format,
	isFirstDayOfMonth,
	isSameDay,
	min,
	parseISO,
	startOfDay,
	startOfMonth,
	startOfWeek,
} from 'date-fns';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

import { FormatDateMode } from '../../../enums';
import { formatDate as formatUserDate } from '../../../utils';
import { SchedulerView } from '../enums/SchedulerView';

// [Claude] The week starts on Sunday, as in QCalendar.
export const periods = {
	[SchedulerView.Day]: {
		start: startOfDay,
		end: endOfDay,
		add: addDays,
		label: {
			dateStyle: 'long',
		},
	},
	[SchedulerView.Week]: {
		start: startOfWeek,
		end: endOfWeek,
		add: addWeeks,
		label: {
			dateStyle: 'long',
		},
	},
	[SchedulerView.Month]: {
		start: startOfMonth,
		end: endOfMonth,
		add: addMonths,
		label: {
			month: 'long',
			year: 'numeric',
		},
	},
} as const;

/** [Claude] `new Date(2026, 9, 6)` → `'2026-10-06'`. `wt-scheduler-date-navigator`: bounds, prev/next. */
export const formatDate = (day: Date) => format(day, 'yyyy-MM-dd');

/**
 * [Claude] The backend's day → `YYYY-MM-DD`: `'1791244800000'` → `'2026-10-06'`, none → `''`.
 * The backend sends a day (`date`, `absentAt`, `startDateAt`…) as 00:00 UTC of it in epoch ms, so its UTC day is the day itself.
 * `wt-scheduler-date-navigator`: bounds; `getAgentDays`: the days of the agents.
 */
export const formatUtcDay = (timestamp?: string) =>
	timestamp ? formatInTimeZone(Number(timestamp), 'UTC', 'yyyy-MM-dd') : '';

/**
 * [Claude] A day → the format the backend needs for a day (`date.from`, `date.to`, `absentAt`…): 00:00 UTC of it in epoch ms.
 * `new Date(2026, 9, 6, 23, 59)` → `'1791244800000'`: the time is dropped, so the period's end (23:59) gives its day,
 * and the local time zone does not shift it to the day before.
 */
export const toUtcDay = (day: Date) =>
	String(fromZonedTime(formatDate(day), 'UTC').getTime());

/**
 * [Claude] A shift or a pause → its time in the user's time zone: `{ startAt: '1791277200000', endAt: '1791309600000' }`
 * → `'9:00–18:00'` (a user in UTC). `wt-scheduler-shift-cell`, `wt-scheduler-pause-chip`.
 */
export const formatTimeRange = ({
	startAt,
	endAt,
}: {
	startAt?: string;
	endAt?: string;
}) =>
	`${formatUserDate(startAt, FormatDateMode.TIME)}–${formatUserDate(endAt, FormatDateMode.TIME)}`;

/** [Claude] `'2026-10-06'`, `{ day: 'numeric', weekday: 'short' }` → `'6 Tue'`. `wt-scheduler-header`*/
export const formatDayLabel = (
	date: string,
	locale: string,
	options: Intl.DateTimeFormatOptions,
) => new Intl.DateTimeFormat(locale, options).format(parseISO(date));

/** [Claude] Week of `'2026-10-01'`: `'2026-09-27'` → 4, `'2026-10-01'` → 3, other days → 0. `wt-scheduler-{week,month}-view`: month label width. */
export const getMonthDays = ({
	date,
	view,
	around,
}: {
	/** [Claude] The column's day, `YYYY-MM-DD`. */
	date: string;
	view: SchedulerView;
	/** [Claude] Any day of the shown period, `YYYY-MM-DD`. */
	around: string;
}) => {
	const day = parseISO(date);
	const periodStart = periods[view].start(parseISO(around));
	if (!isSameDay(day, periodStart) && !isFirstDayOfMonth(day)) return 0;
	return (
		differenceInCalendarDays(
			min([
				endOfMonth(day),
				periods[view].end(periodStart),
			]),
			day,
		) + 1
	);
};
