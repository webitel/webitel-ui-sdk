import type {
	WfmHoliday,
	WfmScheduleCalendar,
} from '@webitel/api-services/gen/models';
import {
	formatDate,
	utcDayTimestampToIsoDay,
} from '@webitel/api-services/utils';
import {
	addDays,
	addMonths,
	addWeeks,
	differenceInCalendarDays,
	endOfDay,
	endOfISOWeek,
	endOfMonth,
	format,
	isFirstDayOfMonth,
	isSameDay,
	min,
	parseISO,
	startOfDay,
	startOfISOWeek,
	startOfMonth,
} from 'date-fns';

import { FormatDateMode } from '../../../enums';
import { SchedulerView } from '../enums/SchedulerView';

/** [Claude] From Monday, as `startOfISOWeek`; QCalendar's `0` is Sunday. */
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

/** [Claude] QCalendar's day key, not a label, so no locale; labels use `formatDayLabel`. */
export const toIsoDay = (day: Date) => format(day, 'yyyy-MM-dd');

/** [Claude] Epoch ms → `'9:00–18:00'` in the zone. */
export const formatTimeRange = ({
	startAt,
	endAt,
	timeZone,
}: {
	startAt?: string;
	endAt?: string;
	timeZone: string;
}) => {
	const formatTime = (time?: string) =>
		formatDate(time, FormatDateMode.TIME, {
			timezone: timeZone,
		});
	return `${formatTime(startAt)}–${formatTime(endAt)}`;
};

export const formatDayLabel = ({
	date,
	locale,
	options,
}: {
	date: string;
	locale: string;
	options: Intl.DateTimeFormatOptions;
}) => new Intl.DateTimeFormat(locale, options).format(parseISO(date));

/** [Claude] Month label width. Week of `'2026-10-01'`: `'2026-09-27'` → 4, `'2026-10-01'` → 3, others → 0. */
export const getMonthDays = ({
	date,
	view,
	around,
}: {
	date: string;
	view: SchedulerView;
	/** [Claude] Any day of the shown period. */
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

/** [Claude] Once per period, so a cell compares `YYYY-MM-DD` with no conversion. */
export const getHolidayDays = (holidays: WfmHoliday[] = []) =>
	new Set(holidays.map((holiday) => utcDayTimestampToIsoDay(holiday.date)));

const WEEKEND_DAYS = [
	6,
	0,
];

export const isDayOff = ({
	date,
	weekday,
	calendar,
	holidayDays,
}: {
	date: string;
	/** [Claude] `0` is Sunday, as in the calendar's `week`. */
	weekday: number;
	calendar?: WfmScheduleCalendar;
	holidayDays: Set<string>;
}) => {
	if (holidayDays.has(date)) return true;
	return calendar?.week
		? !calendar.week[weekday]?.ranges?.length
		: WEEKEND_DAYS.includes(weekday);
};

export const getDayClass = ({
	date,
	weekday,
	today,
	calendar,
	holidayDays,
}: {
	/** [Claude] `YYYY-MM-DD`. */
	date: string;
	/** [Claude] QCalendar's `timestamp.weekday`, so a cell parses no date. */
	weekday: number;
	/** [Claude] `YYYY-MM-DD` in the zone. */
	today: string;
	calendar?: WfmScheduleCalendar;
	holidayDays: Set<string>;
}) => ({
	'wt-scheduler-weekend': isDayOff({
		date,
		weekday,
		calendar,
		holidayDays,
	}),
	'wt-scheduler-today': date === today,
});
