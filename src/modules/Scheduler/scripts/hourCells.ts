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

import { hasAbsence } from './agentsWithDays';
import { toIsoDay } from './period';

interface DayHour {
	/** [Claude] QCalendar's hour: past midnight it goes on past 23 (22:00–06:00 → 22–29). */
	hour: number;
	/** [Claude] On the calendar's clock: used for the keys of the agent's `days`. */
	hourStart: Date;
	/** [Claude] Real moments in the zone, whatever the browser's zone is. */
	hourInterval: Interval<Date>;
}

/** [Claude] Counted once per day, shared by the hour cells and the Forecast row. */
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
 * [Claude] Shifts in the hour for at least a minute, also from the day before (a shift through midnight).
 * Hour 9: 9:30–18:15 → yes; 8:00–9:00 → no.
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

/** [Claude] A pause is shown once, in the hour it starts in. */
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
 * [Claude] `day` keeps only the shifts of the hour (the absence as is); `pauses` start in the hour.
 * Shift 9:30–18:15, pauses 10:30, 13:00: hour 10 → shift + 10:30; hour 19 → empty.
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

/** [Claude] Once per agent, not per cell render. Empty hours are left out, so nothing is mounted there. */
export const getDayHourCells = ({
	days,
	date,
	dayHours,
}: {
	days: Record<string, WfmAgentSchedule>;
	date: string;
	dayHours: DayHour[];
}): Partial<Record<number, ReturnType<typeof getHourCell>>> =>
	Object.fromEntries(
		dayHours
			.map((dayHour) => ({
				hour: dayHour.hour,
				cell: getHourCell({
					days,
					date,
					dayHour,
				}),
			}))
			.filter(({ cell }) => cell.day.shifts.length || hasAbsence(cell.day))
			.map(({ hour, cell }) => [
				hour,
				cell,
			]),
	);
