import { isObject } from 'lodash-es';
import { RelativeDatetimeValue } from '../../../../enums';
import {
	isRelativeDatetimeValue,
	normalizeToTimestamp,
} from '../../../../scripts';
import type { ApiParams } from '../../_shared/types';

// filter values are heterogeneous (string, number, object, array) — not worth
// modeling per filter key
type FilterTransformer = (
	// biome-ignore lint/suspicious/noExplicitAny: see comment above
	value: any,
	key: string,
) => string | string[] | undefined;

const filterTransformersMap: Record<string, FilterTransformer> = {
	createdAt: (createdAt) => {
		const arr = [];
		if (!createdAt) {
			arr.push(
				`created_at.from=${normalizeToTimestamp(RelativeDatetimeValue.Today, {
					round: 'start',
				})}`,
			);
		} else {
			if (typeof createdAt === 'string') {
				arr.push(
					`created_at.from=${normalizeToTimestamp(createdAt, {
						round: 'start',
					})}`,
					`created_at.to=${normalizeToTimestamp(createdAt, {
						round: 'end',
					})}`,
				);
			} else {
				if (createdAt.from) arr.push(`created_at.from=${createdAt.from}`);
				if (createdAt.to) arr.push(`created_at.to=${createdAt.to}`);
			}
		}
		return arr;
	},
	status: (value) => `status_condition=${value.conditions}`,
	source: (value) => `source=${value}`,
	author: (value) => `created_by=${value}`,
	reporter: (value) => `reporter=${value}`,
	impacted: (value) => `impacted=${value}`,
	assignee: (value) =>
		value.unassigned
			? `assignee=${value.list},${null}`
			: `assignee=${value.list}`,
	contactGroup: (value) =>
		value.unassigned ? `group=${value.list},${null}` : `group=${value.list}`,
	priority: (value) => `priority=${value}`,
	closeReasonGroups: (value) => `close_reason=${value.conditions}`,
	rating: (value) => {
		const arr = [];
		if (value.from) arr.push(`rating.from=${value.from}`);
		if (value.to) arr.push(`rating.to=${value.to}`);
		return arr;
	},
	service: (value) => `service=${value}`,
	sla: (value) => `sla=${value}`,
	slaCondition: (value) => `sla_condition=${value.conditions}`,
	reactionTime: (value) => {
		const arr = [];
		if (value.from) arr.push(`planned_reaction_at.from=${value.from}`);
		if (value.to) arr.push(`planned_reaction_at.to=${value.to}`);
		return arr;
	},
	resolutionTime: (value) => {
		const arr = [];
		if (value.from) arr.push(`planned_resolve_at.from=${value.from}`);
		if (value.to) arr.push(`planned_resolve_at.to=${value.to}`);
		return arr;
	},
	actualReactionTime: (value) => {
		const arr = [];
		if (value.from) arr.push(`reacted_at.from=${value.from}`);
		if (value.to) arr.push(`reacted_at.to=${value.to}`);
		return arr;
	},
	actualResolutionTime: (value) => {
		const arr = [];
		if (value.from) arr.push(`resolved_at.from=${value.from}`);
		if (value.to) arr.push(`resolved_at.to=${value.to}`);
		return arr;
	},
	hasAttachment: (value) => `attachments=${value}`,
	others: (value, key) => {
		const makeArrWithStringValuesFromObjectValue = (
			value: ApiParams,
			key: string,
		) => {
			return Object.entries(value).map(
				([propKey, propValue]) => `${key}.${propKey}=${propValue}`,
			);
		};

		/* then value is magic datetime string */
		if (isRelativeDatetimeValue(value)) {
			const normalizedValue = {
				from: normalizeToTimestamp(value, {
					round: 'start',
				}),
				to: normalizeToTimestamp(value, {
					round: 'end',
				}),
			};
			return makeArrWithStringValuesFromObjectValue(normalizedValue, key);
		}

		/**
		 * @author @dlohvinov
		 * if..., then assume its a datetime
		 */
		if (value?.from || value?.to) {
			const normalizedValue: {
				from?: number;
				to?: number;
			} = {};

			if (value.from) {
				normalizedValue.from = normalizeToTimestamp(value.from);
			}

			if (value.to) {
				normalizedValue.to = normalizeToTimestamp(value.to);
			}

			return makeArrWithStringValuesFromObjectValue(normalizedValue, key);
		}

		if (!isObject(value) || Array.isArray(value)) return `${key}=${value}`;

		return makeArrWithStringValuesFromObjectValue(value, key);
	},
};

export const stringifyCaseFilters = (filters: ApiParams) => {
	const result: string[] = [];

	for (const [key, value] of Object.entries(filters)) {
		const transformer = Object.hasOwn(filterTransformersMap, key)
			? filterTransformersMap[key]
			: filterTransformersMap.others;

		const strValue = transformer(value, key);

		if (value != null && strValue) {
			if (Array.isArray(strValue)) {
				result.push(...strValue);
			} else result.push(strValue);
		}
	}
	return result;
};
