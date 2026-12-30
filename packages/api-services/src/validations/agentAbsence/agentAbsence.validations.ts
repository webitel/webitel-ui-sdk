import { z } from 'zod';

import {
	getTimeRangeErrors,
	refineTimeRangesNotIntersect,
} from '../_shared/timeRange.validations';

/**
 * [Claude] The periods of the Add absence form: days as 00:00 UTC epoch ms, both included.
 * Periods of the rows must not share a day (US_02.05).
 */
const absencePeriodsSchema = z
	.array(
		z.object({
			start: z.number(),
			end: z.number(),
		}),
	)
	.superRefine(
		refineTimeRangesNotIntersect({
			key: 'absencePeriodsNotOverlap',
		}),
	);

/** [Claude] Row errors for `useTimeRangesValidation` (ui-datalist): rows as `{ start, end }`. */
export const getAbsencePeriodErrors = (items: unknown) =>
	getTimeRangeErrors(absencePeriodsSchema, items);
