import type { WfmWorkingSchedule } from '@webitel/api-services/gen/models';
import { z } from 'zod';

import {
	filledLookupSchema,
	flexibleLookupSchema,
} from '../_shared/lookup.validations';
import type { ZodShape } from '../types';

/**
 * [Claude] WFM schedule popup schema (Create / Edit schedule, US_05.03, US_05.04).
 *
 * The dates are 00:00 UTC of the day in epoch ms, so the end may equal the
 * start (a one-day schedule) but not come before it.
 */
export const workingScheduleSchema = z
	.object<ZodShape<WfmWorkingSchedule>>({
		name: z.string().trim().min(1).max(250),
		team: filledLookupSchema,
		calendar: filledLookupSchema,
		startDateAt: z.union([
			z.string().min(1),
			z.number(),
		]),
		endDateAt: z.union([
			z.string().min(1),
			z.number(),
		]),
		extraSkills: z.array(flexibleLookupSchema).default([]),
		blockOutsideActivity: z.boolean().default(false),
	})
	.superRefine(({ startDateAt, endDateAt }, ctx) => {
		if (!startDateAt || !endDateAt) return;
		const start = Number(startDateAt);
		if (Number(endDateAt) >= start) return;
		// [Claude] The standard "too small" date issue, as the SLA validity dates have it.
		ctx.addIssue({
			code: 'too_small',
			origin: 'date',
			minimum: start,
			inclusive: true,
			input: endDateAt,
			path: [
				'endDateAt',
			],
		});
	});
