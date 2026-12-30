import { minutesInDay } from 'date-fns/constants';
import { z } from 'zod';

import { i18nIssue } from './i18nIssue';

export const dayMinuteSchema = z
	.number()
	.int()
	.refine(
		(value) => value >= 0 && value < minutesInDay,
		i18nIssue('hourRange'),
	);

export type TimeRange = {
	start: number;
	end: number;
};

export type TimeRangeError = {
	index: number;
	prop: string;
	key: string;
};

const RANGE_PROPS = [
	'start',
	'end',
] as const;

const addRangeIssue = (
	ctx: z.RefinementCtx,
	key: string,
	...path: number[]
) => {
	RANGE_PROPS.forEach((prop) => {
		ctx.addIssue({
			code: 'custom',
			path: [
				...path,
				prop,
			],
			...i18nIssue(key),
		});
	});
};

export const refineTimeRangeStartLessThanEnd = (
	item: TimeRange,
	ctx: z.RefinementCtx,
) => {
	if (item.start >= item.end) addRangeIssue(ctx, 'timerangeStartLessThanEnd');
};

/** [Claude] an empty range (start = end) is reported once, on `end` */
export const refineTimeRangeEndNotEqualStart = (
	item: TimeRange,
	ctx: z.RefinementCtx,
) => {
	if (item.start !== item.end) return;
	ctx.addIssue({
		code: 'custom',
		path: [
			'end',
		],
		...i18nIssue('timerangeEndNotEqualStart'),
	});
};

export const timeRangeSchema = z
	.object({
		start: dayMinuteSchema,
		end: dayMinuteSchema,
	})
	.superRefine(refineTimeRangeStartLessThanEnd);

/**
 * [Claude] range length in minutes, crossing midnight when `end` is before `start`
 * (22:00–06:00 → 8h); an unset bound counts as 0
 */
export const getTimeRangeDuration = (range: Partial<TimeRange>) =>
	((range.end ?? 0) - (range.start ?? 0) + minutesInDay) % minutesInDay;

/**
 * [Claude] sets the length by moving `end`, wrapping past midnight; `start` stays
 */
export const setTimeRangeDuration = (
	range: Partial<TimeRange>,
	minutes: number,
) => {
	range.end = ((range.start ?? 0) + minutes) % minutesInDay;
};

const isIntersecting = (a: TimeRange, b: TimeRange) =>
	a.start <= b.end && b.start <= a.end;

/**
 * [Claude] Rows whose ranges share a point get the error under `start` and `end`.
 * `groupBy` — only rows of one group are compared (e.g. of one day); `key` — the message (`validation.<key>`):
 * the time ranges' one by default, e.g. absence periods have their own.
 */
export const refineTimeRangesNotIntersect =
	<T extends TimeRange>({
		groupBy,
		key = 'timerangeNotIntersect',
	}: {
		groupBy?: (item: T) => unknown;
		key?: string;
	} = {}) =>
	(items: T[], ctx: z.RefinementCtx) => {
		items.forEach((item, index) => {
			const hasIntersection = items.some(
				(other, otherIndex) =>
					otherIndex !== index &&
					groupBy?.(item) === groupBy?.(other) &&
					isIntersecting(item, other),
			);

			if (hasIntersection) addRangeIssue(ctx, key, index);
		});
	};

export const getTimeRangeErrors = (
	schema: z.ZodType,
	items: unknown,
): TimeRangeError[] => {
	const result = schema.safeParse(items);

	if (result.success) return [];

	return result.error.issues.flatMap((issue) => {
		const [index, prop] = issue.path;
		const key = issue.code === 'custom' ? issue.params?.i18nKey : undefined;

		if (
			typeof index !== 'number' ||
			typeof prop !== 'string' ||
			typeof key !== 'string'
		) {
			return [];
		}

		return [
			{
				index,
				prop,
				key,
			},
		];
	});
};
