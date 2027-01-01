import { getDefaultsFromZodSchema } from '@webitel/api-services/utils';
import { describe, expect, it } from 'vitest';

import { workingScheduleSchema } from '../workingSchedule.validations';

const issuePaths = (
	result: ReturnType<typeof workingScheduleSchema.safeParse>,
) => result.error?.issues.map(({ path }) => path.join('.')) ?? [];

const JAN_1 = String(Date.UTC(2027, 0, 1));
const JAN_31 = String(Date.UTC(2027, 0, 31));

const filled = {
	name: 'January',
	team: {
		id: '1',
		name: 'Team',
	},
	calendar: {
		id: '2',
		name: 'Calendar',
	},
	startDateAt: JAN_1,
	endDateAt: JAN_31,
};

describe('workingScheduleSchema', () => {
	it('seeds a new schedule with no skills and the switch off', () => {
		expect(getDefaultsFromZodSchema(workingScheduleSchema, {})).toEqual({
			extraSkills: [],
			blockOutsideActivity: false,
		});
	});

	it('accepts a filled schedule', () => {
		expect(workingScheduleSchema.safeParse(filled).success).toBe(true);
	});

	it('accepts a one-day schedule', () => {
		expect(
			workingScheduleSchema.safeParse({
				...filled,
				endDateAt: JAN_1,
			}).success,
		).toBe(true);
	});

	// [Claude] wt-datepicker gives a picked date back as a number
	it('accepts dates picked as numbers', () => {
		expect(
			workingScheduleSchema.safeParse({
				...filled,
				startDateAt: Number(JAN_1),
				endDateAt: Number(JAN_31),
			}).success,
		).toBe(true);
	});

	it('rejects a picked end date before a saved start date', () => {
		expect(
			issuePaths(
				workingScheduleSchema.safeParse({
					...filled,
					startDateAt: JAN_31,
					endDateAt: Number(JAN_1),
				}),
			),
		).toEqual([
			'endDateAt',
		]);
	});

	it('requires the name, team, calendar and both dates', () => {
		expect(
			issuePaths(
				workingScheduleSchema.safeParse({
					name: '  ',
					team: {},
					calendar: {},
				}),
			),
		).toEqual(
			expect.arrayContaining([
				'name',
				'team.id',
				'calendar.id',
				'startDateAt',
				'endDateAt',
			]),
		);
	});

	it('limits the name to 250 characters', () => {
		expect(
			issuePaths(
				workingScheduleSchema.safeParse({
					...filled,
					name: 'a'.repeat(251),
				}),
			),
		).toEqual([
			'name',
		]);
	});

	it('rejects an end date before the start date', () => {
		expect(
			issuePaths(
				workingScheduleSchema.safeParse({
					...filled,
					startDateAt: JAN_31,
					endDateAt: JAN_1,
				}),
			),
		).toEqual([
			'endDateAt',
		]);
	});

	// [Claude] the form shows every error at once, so the date check runs with other fields still empty
	it('reports the end date before the start date with an empty name', () => {
		expect(
			issuePaths(
				workingScheduleSchema.safeParse({
					...filled,
					name: '',
					startDateAt: JAN_31,
					endDateAt: JAN_1,
				}),
			),
		).toEqual(
			expect.arrayContaining([
				'name',
				'endDateAt',
			]),
		);
	});
});
