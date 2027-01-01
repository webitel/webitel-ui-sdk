import type {
	WfmHoliday,
	WfmScheduleCalendar,
} from '@webitel/api-services/gen/models';
import { dateToUtcDayTimestamp, formatDate } from '@webitel/api-services/utils';
import {
	addDays,
	addMonths,
	addWeeks,
	differenceInCalendarDays,
	endOfDay,
	endOfISOWeek,
	endOfMonth,
	format,
	getDay,
	isFirstDayOfMonth,
	isSameDay,
	isWeekend,
	min,
	parseISO,
	startOfDay,
	startOfISOWeek,
	startOfMonth,
} from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';

import { FormatDateMode } from '../../../enums';
import { SchedulerView } from '../enums/SchedulerView';

/** [Claude] The days of the week in order, from Monday: QCalendar's `weekdays` (`0` is Sunday), as `startOfISOWeek` in `periods`. */
export const weekdays = [
	1,
	2,
	3,
	4,
	5,
	6,
	0,
];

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
		start: startOfISOWeek,
		end: endOfISOWeek,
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

/**
 * [Claude] `new Date(2026, 9, 6)` → `'2026-10-06'`. `wt-scheduler-date-navigator`: bounds, prev/next.
 * ISO `YYYY-MM-DD` is QCalendar's day key, not a label, so it does not follow the locale; labels go through `formatDayLabel`.
 */
export const toIsoDay = (day: Date) => format(day, 'yyyy-MM-dd');

/**
 * [Claude] A shift or a pause → its time in the zone (`useSchedulerTimeZone`): `{ startAt: '1791277200000', endAt: '1791309600000' }`,
 * `'UTC'` → `'9:00–18:00'`. `wt-scheduler-shift-cell`, `wt-scheduler-pause-chip`.
 */
export const formatTimeRange = (
	{
		startAt,
		endAt,
	}: {
		startAt?: string;
		endAt?: string;
	},
	timeZone: string,
) => {
	const formatTime = (time?: string) =>
		formatDate(time, FormatDateMode.TIME, {
			timezone: timeZone,
		});
	return `${formatTime(startAt)}–${formatTime(endAt)}`;
};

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

/**
 * [Claude] The day is not a working one, to color it red: a holiday or a day without working hours in the calendar;
 * no calendar (the Agents page) — Saturday and Sunday.
 */
export const isDayOff = ({
	date,
	calendar,
	holidays = [],
}: {
	/** [Claude] `YYYY-MM-DD`. */
	date: string;
	calendar?: WfmScheduleCalendar;
	holidays?: WfmHoliday[];
}) => {
	const day = parseISO(date);
	// [Claude] The holiday's day comes in the backend's day format: the cell's day in the same form.
	const timestamp = dateToUtcDayTimestamp(day);
	const isHoliday = holidays.some((holiday) => holiday.date === timestamp);
	const hasNoWorkingHours = calendar?.week
		? !calendar.week[getDay(day)]?.ranges?.length
		: isWeekend(day);
	return isHoliday || hasNoWorkingHours;
};

/**
 * [Claude] Today in the zone (`useSchedulerTimeZone`), `YYYY-MM-DD`: its date is blue, the Day view shows «Today».
 * Week and Month keep it in a computed, not in each cell: QCalendar asks a cell's class for every agent and day.
 */
export const getToday = (timeZone: string) =>
	formatInTimeZone(Date.now(), timeZone, 'yyyy-MM-dd');

/**
 * [Claude] The classes of a day in `wt-scheduler-{day,week,month}-view`: a weekend is red, today is blue.
 * `'2026-10-04'` (Sunday, no calendar), today `'2026-10-04'` → `{ 'wt-scheduler-weekend': true, 'wt-scheduler-today': true }`.
 */
export const getDayClass = ({
	date,
	today,
	calendar,
	holidays,
}: {
	/** [Claude] `YYYY-MM-DD`. */
	date: string;
	/** [Claude] `getToday(timeZone)`, `YYYY-MM-DD`. */
	today: string;
	calendar?: WfmScheduleCalendar;
	holidays?: WfmHoliday[];
}) => ({
	'wt-scheduler-weekend': isDayOff({
		date,
		calendar,
		holidays,
	}),
	'wt-scheduler-today': date === today,
});
