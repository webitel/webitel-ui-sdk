import type { WfmScheduleCalendar } from '@webitel/api-services/gen/models';
import { describe, expect, it } from 'vitest';

import { SchedulerView } from '../../enums/SchedulerView';
import {
	getDayClass,
	getHolidayDays,
	getMonthDays,
	isDayOff,
	toIsoDay,
} from '../period';

describe('toIsoDay', () => {
	it('gives the day as QCalendar keys it', () => {
		expect(toIsoDay(new Date(2026, 9, 6, 23, 59))).toBe('2026-10-06');
	});
});

describe('getMonthDays', () => {
	it('gives the columns of the month from the first column of the week', () => {
		expect(
			getMonthDays({
				date: '2026-09-28',
				view: SchedulerView.Week,
				around: '2026-10-01',
			}),
		).toBe(3);
	});

	it('gives the columns of the next month from its first day', () => {
		expect(
			getMonthDays({
				date: '2026-10-01',
				view: SchedulerView.Week,
				around: '2026-10-01',
			}),
		).toBe(4);
	});

	it('gives 0 for a column inside the month', () => {
		expect(
			getMonthDays({
				date: '2026-09-29',
				view: SchedulerView.Week,
				around: '2026-10-01',
			}),
		).toBe(0);
	});

	it('gives the whole month in the month view', () => {
		expect(
			getMonthDays({
				date: '2026-10-01',
				view: SchedulerView.Month,
				around: '2026-10-15',
			}),
		).toBe(31);
	});
});

describe('isDayOff', () => {
	const noHolidays = getHolidayDays();

	it('takes Saturday and Sunday off without a calendar', () => {
		expect(
			isDayOff({
				date: '2026-10-04',
				weekday: 0,
				holidayDays: noHolidays,
			}),
		).toBe(true);
		expect(
			isDayOff({
				date: '2026-10-05',
				weekday: 1,
				holidayDays: noHolidays,
			}),
		).toBe(false);
	});

	it('takes off a day without working hours in the calendar', () => {
		const calendar = {
			week: [
				{},
				{
					ranges: [
						{
							startTimeAt: 540,
							endTimeAt: 1080,
						},
					],
				},
			],
		} as WfmScheduleCalendar;

		expect(
			isDayOff({
				date: '2026-10-05',
				weekday: 1,
				calendar,
				holidayDays: noHolidays,
			}),
		).toBe(false);
		expect(
			isDayOff({
				date: '2026-10-04',
				weekday: 0,
				calendar,
				holidayDays: noHolidays,
			}),
		).toBe(true);
	});

	it('takes a holiday off on a working day', () => {
		expect(
			isDayOff({
				date: '2026-10-06',
				weekday: 2,
				holidayDays: getHolidayDays([
					{
						date: String(Date.UTC(2026, 9, 6)),
					},
				]),
			}),
		).toBe(true);
	});
});

describe('getDayClass', () => {
	it('marks a weekend and today', () => {
		expect(
			getDayClass({
				date: '2026-10-04',
				weekday: 0,
				today: '2026-10-04',
				holidayDays: getHolidayDays(),
			}),
		).toEqual({
			'wt-scheduler-weekend': true,
			'wt-scheduler-today': true,
		});
	});
});
