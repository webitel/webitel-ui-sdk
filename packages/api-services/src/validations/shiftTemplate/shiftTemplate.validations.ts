import type { WfmShiftTemplate } from '@webitel/api-services/gen/models';
import { z } from 'zod';

import {
	dayMinuteSchema,
	getTimeRangeErrors,
	refineTimeRangeEndNotEqualStart,
	type TimeRange,
} from '../_shared/timeRange.validations';
import type { ZodShape } from '../types';

/**
 * [Claude] each row is a part of the shift, in minutes of the day; it may cross
 * midnight (22:00–06:00), so only start = end is rejected, under `end`
 */
const shiftTemplateTimeSchema = z
	.object({
		start: dayMinuteSchema,
		end: dayMinuteSchema,
	})
	.superRefine(refineTimeRangeEndNotEqualStart);

const shiftTemplateTimesSchema = z.array(shiftTemplateTimeSchema).min(1);

/**
 * [Claude] row errors for `useTimeRangesValidation`: regle marks a row as a plain field,
 * so the custom range issues are read from the schema directly
 */
export const getShiftTemplateTimeRangeErrors = (items: unknown) =>
	getTimeRangeErrors(shiftTemplateTimesSchema, items);

/**
 * [Claude] a new template row: 9:00–18:00, 9 hours (minutes of the day).
 * Shared by the schema default and the form's "add row" action.
 */
export const getDefaultShiftTemplateTime = (): TimeRange => ({
	start: 9 * 60,
	end: 18 * 60,
});

export const shiftTemplateSchema = z.object<ZodShape<WfmShiftTemplate>>({
	name: z.string().min(1).max(250).default(''),
	description: z.string().optional().default(''),
	times: shiftTemplateTimesSchema.default(() => [
		getDefaultShiftTemplateTime(),
	]),
});
