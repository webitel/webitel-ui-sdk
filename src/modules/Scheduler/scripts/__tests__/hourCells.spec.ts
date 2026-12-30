import {
	WfmAbsenceType,
	type WfmAgentSchedule,
} from '@webitel/api-services/gen/models';
import { describe, expect, it } from 'vitest';

import { getDayHourCells, getDayHours } from '../hourCells';

const DATE = '2026-10-06';

/** [Claude] A moment of October 2026 in UTC, epoch ms as the API sends it. */
const at = (day: number, hour: number, minute = 0) =>
	String(Date.UTC(2026, 9, day, hour, minute));

const getCells = (
	days: Record<string, WfmAgentSchedule>,
	hours: {
		start: number;
		count: number;
	},
) =>
	getDayHourCells({
		days,
		date: DATE,
		dayHours: getDayHours({
			date: DATE,
			hours,
			timeZone: 'UTC',
		}),
	});

describe('getDayHours', () => {
	it('gives each hour as a moment in the zone', () => {
		const [nine, ten] = getDayHours({
			date: DATE,
			hours: {
				start: 9,
				count: 2,
			},
			timeZone: 'Europe/Kyiv',
		});

		expect(nine.hour).toBe(9);
		expect(nine.hourInterval.start.getTime()).toBe(Date.UTC(2026, 9, 6, 6));
		expect(ten.hourInterval.end.getTime()).toBe(Date.UTC(2026, 9, 6, 8));
	});

	it('goes on past 23 after midnight, on the next day', () => {
		const dayHours = getDayHours({
			date: DATE,
			hours: {
				start: 22,
				count: 8,
			},
			timeZone: 'UTC',
		});

		expect(dayHours.map(({ hour }) => hour)).toEqual([
			22,
			23,
			24,
			25,
			26,
			27,
			28,
			29,
		]);
		expect(dayHours[3].hourInterval.start.getTime()).toBe(
			Date.UTC(2026, 9, 7, 1),
		);
	});
});

describe('getDayHourCells', () => {
	const shift = {
		id: '1',
		startAt: at(6, 9, 30),
		endAt: at(6, 18, 15),
		pauses: [
			{
				id: 'p1',
				startAt: at(6, 10, 30),
				endAt: at(6, 10, 45),
			},
			{
				id: 'p2',
				startAt: at(6, 13),
				endAt: at(6, 14),
			},
			{
				id: 'p3',
				startAt: at(6, 13, 20),
				endAt: at(6, 13, 35),
			},
		],
	};

	const cells = getCells(
		{
			[DATE]: {
				date: at(6, 0),
				shifts: [
					shift,
				],
			},
		},
		{
			start: 8,
			count: 12,
		},
	);

	it('fills every hour the shift runs in, even for a minute', () => {
		expect(cells[9]?.day.shifts).toEqual([
			shift,
		]);
		expect(cells[18]?.day.shifts).toEqual([
			shift,
		]);
	});

	it('has no cell for an hour without a shift', () => {
		expect(cells[8]).toBeUndefined();
		expect(cells[19]).toBeUndefined();
	});

	it('shows a pause only in the hour it starts in', () => {
		expect(cells[9]?.pauses).toEqual([]);
		expect(cells[10]?.pauses.map(({ id }) => id)).toEqual([
			'p1',
		]);
		expect(cells[13]?.pauses.map(({ id }) => id)).toEqual([
			'p2',
			'p3',
		]);
		expect(cells[14]?.pauses).toEqual([]);
	});

	it('leaves out a shift that ends where the hour starts', () => {
		const early = getCells(
			{
				[DATE]: {
					shifts: [
						{
							id: '2',
							startAt: at(6, 8),
							endAt: at(6, 9),
						},
					],
				},
			},
			{
				start: 8,
				count: 2,
			},
		);

		expect(early[8]?.day.shifts).toHaveLength(1);
		expect(early[9]).toBeUndefined();
	});

	it('shows a night shift of the day before in the hours after midnight', () => {
		const night = getCells(
			{
				'2026-10-05': {
					shifts: [
						{
							id: '3',
							startAt: at(5, 22),
							endAt: at(6, 6),
						},
					],
				},
			},
			{
				start: 0,
				count: 8,
			},
		);

		expect(night[0]?.day.shifts).toHaveLength(1);
		expect(night[5]?.day.shifts).toHaveLength(1);
		expect(night[6]).toBeUndefined();
	});

	it('shows a night shift in the hours past 23 of its own day', () => {
		const night = getCells(
			{
				[DATE]: {
					shifts: [
						{
							id: '4',
							startAt: at(6, 22),
							endAt: at(7, 6),
						},
					],
				},
			},
			{
				start: 22,
				count: 8,
			},
		);

		expect(night[22]?.day.shifts).toHaveLength(1);
		expect(night[29]?.day.shifts).toHaveLength(1);
	});

	it('shows an absence in every hour', () => {
		const absent = getCells(
			{
				[DATE]: {
					date: at(6, 0),
					absence: WfmAbsenceType.AbsenceTypeVacation,
				},
			},
			{
				start: 9,
				count: 3,
			},
		);

		expect(Object.keys(absent)).toEqual([
			'9',
			'10',
			'11',
		]);
		expect(absent[10]?.day.absence).toBe(WfmAbsenceType.AbsenceTypeVacation);
	});
});
