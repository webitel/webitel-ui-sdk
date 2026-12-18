import type {
	WfmAgentSchedule,
	WfmAgentScheduleShift,
} from '@webitel/api-services/gen/models';
import { getUserTimeZone } from '@webitel/api-services/utils';
import {
	addHours,
	areIntervalsOverlapping,
	type Interval,
	parseISO,
	setHours,
} from 'date-fns';
import { fromZonedTime } from 'date-fns-tz';

/**
 * [Claude] One hour of the day, in the user's time zone.
 * `getHour('2026-10-01', 14)` → `{ start: 1 Oct 14:00, end: 1 Oct 15:00 }`.
 */
const getHour = (date: string, hour: number): Interval<Date> => {
	const start = fromZonedTime(
		setHours(parseISO(date), hour),
		getUserTimeZone(),
	);
	return {
		start,
		end: addHours(start, 1),
	};
};

/**
 * [Claude] The agent's shifts that run in the hour even for a minute, of any day.
 * Hour 9: the shift 9:30–18:15 → yes; 22:00–06:00 of the day before → in hours 0–5 of the next day;
 * 8:00–9:00 → no, it ends where the hour starts.
 */
const getHourShifts = (
	days: Record<string, WfmAgentSchedule>,
	hour: Interval<Date>,
) =>
	Object.values(days)
		.flatMap((day) => day.shifts ?? [])
		.filter((shift) =>
			areIntervalsOverlapping(hour, {
				start: Number(shift.startAt),
				end: Number(shift.endAt),
			}),
		);

/**
 * [Claude] The pauses of the shifts that start in the hour: a pause is shown once, in the hour it starts in.
 * Hour 13: 13:00–14:00 and 13:50–14:20 → yes; 12:45–13:15 → no (hour 12); 14:00–14:15 → no (hour 14).
 */
const getHourPauses = (
	shifts: WfmAgentScheduleShift[],
	{ start, end }: Interval<Date>,
) =>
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
 * `date`, `hour` — the hour cell of QCalendar (`timestamp` of `#resource-interval`).
 */
export const getHourDay = (
	days: Record<string, WfmAgentSchedule>,
	{
		date,
		hour,
	}: {
		date: string;
		hour: number;
	},
) => {
	const theHour = getHour(date, hour);
	const shifts = getHourShifts(days, theHour);
	return {
		day: {
			...days[date],
			shifts,
		},
		pauses: getHourPauses(shifts, theHour),
	};
};
