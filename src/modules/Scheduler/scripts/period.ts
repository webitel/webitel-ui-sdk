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
