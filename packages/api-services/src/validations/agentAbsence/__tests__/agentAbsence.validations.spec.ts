import { describe, expect, it } from 'vitest';

import { getAbsencePeriodErrors } from '../agentAbsence.validations';

const DAY = 86400000;

const period = (from: number, to: number) => ({
	start: from * DAY,
	end: to * DAY,
});

describe('getAbsencePeriodErrors', () => {
	it('marks both rows sharing a day, under start and end', () => {
		const errors = getAbsencePeriodErrors([
			period(1, 3),
			period(3, 5),
			period(7, 8),
		]);
		expect(errors).toHaveLength(4);
		expect(errors).toContainEqual({
			index: 1,
			prop: 'end',
			key: 'absencePeriodsNotOverlap',
		});
		expect(errors.some(({ index }) => index === 2)).toBe(false);
	});

	it('lets neighbouring days pass', () => {
		expect(
			getAbsencePeriodErrors([
				period(1, 3),
				period(4, 5),
			]),
		).toEqual([]);
	});
});
