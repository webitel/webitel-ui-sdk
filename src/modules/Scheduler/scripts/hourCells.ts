import type {
	WfmAgentSchedule,
	WfmAgentScheduleShift,
} from '@webitel/api-services/gen/models';
import {
	addHours,
	areIntervalsOverlapping,
	type Interval,
	parseISO,
	setHours,
	subDays,
} from 'date-fns';
import { fromZonedTime } from 'date-fns-tz';
import { range } from 'lodash-es';

import { toIsoDay } from './period';

/** [Claude] An hour of the shown day (`getDayHours`). */
interface DayHour {
	/** [Claude] QCalendar's hour: after midnight it goes on past 23 (22:00–06:00 → hours 22–29). */
	hour: number;
	/** [Claude] The hour on the calendar's clock: its day and the day before are the keys of the agent's `days`. */
	hourStart: Date;
	/** [Claude] The hour as moments in the zone, whatever the browser's zone is. */
	hourInterval: Interval<Date>;
}

/**
 * [Claude] The hours of the shown day in the zone (`useSchedulerTimeZone`), counted once for the day and shared by
 * the agents' hour cells and the Forecast row: `start` 9, `count` 2, `'Europe/Kyiv'` →
 * `[{ hour: 9, hourInterval: 9:00–10:00 Kyiv }, { hour: 10, hourInterval: 10:00–11:00 Kyiv }]`.
 */
export const getDayHours = ({
	date,
	hours: { start, count },
	timeZone,
}: {
	date: string;
	hours: {
		start: number;
		count: number;
	};
	timeZone: string;
}): DayHour[] =>
	range(start, start + count).map((hour) => {
		const hourStart = setHours(parseISO(date), hour);
		const intervalStart = fromZonedTime(hourStart, timeZone);
		return {
			hour,
			hourStart,
			hourInterval: {
				start: intervalStart,
				end: addHours(intervalStart, 1),
			},
		};
	});

/**
 * [Claude] The agent's shifts that run in the hour even for a minute: of the hour's day and of the day before,
 * where a shift through midnight starts.
 * Hour 9: the shift 9:30–18:15 → yes; 22:00–06:00 of the day before → in hours 0–5 of the next day;
 * 8:00–9:00 → no, it ends where the hour starts.
 */
const getHourShifts = ({
	days,
	dayHour: { hourStart, hourInterval },
}: {
	days: Record<string, WfmAgentSchedule>;
	dayHour: DayHour;
}) =>
	[
		days[toIsoDay(subDays(hourStart, 1))],
		days[toIsoDay(hourStart)],
	]
		.flatMap((day) => day?.shifts ?? [])
		.filter((shift) =>
			areIntervalsOverlapping(hourInterval, {
				start: Number(shift.startAt),
				end: Number(shift.endAt),
			}),
		);

/**
 * [Claude] The pauses of the shifts that start in the hour: a pause is shown once, in the hour it starts in.
 * Hour 13: 13:00–14:00 and 13:50–14:20 → yes; 12:45–13:15 → no (hour 12); 14:00–14:15 → no (hour 14).
 */
const getHourPauses = ({
	shifts,
	hourInterval: { start, end },
}: {
	shifts: WfmAgentScheduleShift[];
	hourInterval: Interval<Date>;
}) =>
	shifts
		.flatMap((shift) => shift.pauses ?? [])
		.filter(
			(pause) =>
				Number(pause.startAt) >= Number(start) &&
				Number(pause.startAt) < Number(end),
		);

/**
 * [Claude] What one hour cell of the Day view (Figma: a cell per hour) shows, from the agent's days as they came:
 * `day` — the day with only the shifts that run in the hour (the shifts themselves untouched; the absence as is, so it
 * is in every hour); `pauses` — the pauses that start in the hour.
 *
 * The shift 9:30–18:15 with the pauses 10:30, 13:00 and 13:20:
 * - hour 9 → the shift, no pauses (green);
 * - hour 10 → the shift and the pause 10:30;
 * - hour 13 → the shift and the pauses 13:00 and 13:20;
 * - hour 18 → the shift, no pauses (green);
 * - hour 19 → no shifts (empty).
 * A split 9:00–12:30 and 12:30–18:00: hour 12 → both shifts (one green cell), the pauses of both.
 *
 * `date` — the shown day; `dayHour` — the hour cell of QCalendar (`timestamp` of `#resource-interval`), from `getDayHours`.
 */
const getHourCell = ({
	days,
	date,
	dayHour,
}: {
	days: Record<string, WfmAgentSchedule>;
	date: string;
	dayHour: DayHour;
}) => {
	const shifts = getHourShifts({
		days,
		dayHour,
	});
	return {
		day: {
			...days[date],
			shifts,
		},
		pauses: getHourPauses({
			shifts,
			hourInterval: dayHour.hourInterval,
		}),
	};
};

/**
 * [Claude] All the hour cells of the Day view for one agent, by QCalendar's hour (`getDayHours`: hours 22–29 after midnight).
 * Counted once per agent, not per render of every cell.
 */
export const getDayHourCells = ({
	days,
	date,
	dayHours,
}: {
	days: Record<string, WfmAgentSchedule>;
	date: string;
	dayHours: DayHour[];
}) =>
	Object.fromEntries(
		dayHours.map((dayHour) => [
			dayHour.hour,
			getHourCell({
				days,
				date,
				dayHour,
			}),
		]),
	);
