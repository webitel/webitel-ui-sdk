import { getTimelineHours, toSchedulerDate } from '../dates';

describe('toSchedulerDate', () => {
	it('reads 00:00 UTC of the day as that day', () => {
		expect(toSchedulerDate(Date.parse('2026-10-06T00:00:00Z'))).toBe(
			'2026-10-06',
		);
	});

	it('takes int64 as a string', () => {
		expect(toSchedulerDate(String(Date.parse('2026-12-31T00:00:00Z')))).toBe(
			'2026-12-31',
		);
	});

	it('returns undefined for an empty value', () => {
		expect(toSchedulerDate(undefined)).toBeUndefined();
		expect(toSchedulerDate('')).toBeUndefined();
		expect(toSchedulerDate('not a number')).toBeUndefined();
	});
});

describe('getTimelineHours', () => {
	it('is 24 hours without a scale', () => {
		expect(getTimelineHours()).toEqual({
			start: 0,
			count: 24,
		});
	});

	it('takes a scale inside one day', () => {
		expect(
			getTimelineHours({
				from: 9 * 60,
				to: 21 * 60,
			}),
		).toEqual({
			start: 9,
			count: 12,
		});
	});

	it('ends at midnight when to is before from', () => {
		expect(
			getTimelineHours({
				from: 22 * 60,
				to: 6 * 60,
			}),
		).toEqual({
			start: 22,
			count: 2,
		});
	});

	it('widens a scale that is not on full hours', () => {
		expect(
			getTimelineHours({
				from: 9 * 60 + 30,
				to: 17 * 60 + 15,
			}),
		).toEqual({
			start: 9,
			count: 9,
		});
	});

	it('ends at midnight when the ends are equal', () => {
		expect(
			getTimelineHours({
				from: 8 * 60,
				to: 8 * 60,
			}),
		).toEqual({
			start: 8,
			count: 16,
		});
	});
});
