import type {
	WfmDateRange,
	WfmReadWorkingScheduleForecastResponse,
	WfmReadWorkingSchedulePlannedResponse,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen/models';
import { getWorkingScheduleService } from '../../../gen-wire';
import { getDefaultGetListResponse, getDefaultGetParams } from '../../defaults';
import {
	applyTransform,
	camelToSnake,
	merge,
	notify,
	sanitizeToWire,
	snakeToCamel,
	starToSearch,
} from '../../transformers';
import type {
	AddItemParams,
	ApiParams,
	DeleteItemParams,
	GetItemParams,
	UpdateItemParams,
} from '../_shared/types';

/**
 * [Claude] team_id and state are not in SearchWorkingScheduleRequest yet: the register filters
 * of Team and Status need them from the backend, so the list is explicit instead of the generated zod schema.
 * `fields` is not sent: its list lacks calendar and total_agents.
 */
const listParamsToSend = [
	'q',
	'page',
	'size',
	'sort',
	'team_id',
	'state',
];

/**
 * [Claude] What the client sets; state, agents and the audit fields are the server's.
 */
const fieldsToSend = [
	'name',
	'team',
	'calendar',
	'start_date_at',
	'end_date_at',
	'start_time_at',
	'end_time_at',
	'extra_skills',
	'block_outside_activity',
	'etag',
];

/**
 * [Claude] WFM services wrap both request and response payloads in an `item` envelope.
 */
const itemResponseHandler = (response: ApiParams): WfmWorkingSchedule => ({
	...response.item,
});

const toWireItem = (item: ApiParams) =>
	applyTransform(item, [
		sanitizeToWire(fieldsToSend),
		camelToSnake(),
	]);

const getWorkingSchedulesList = async (params: ApiParams) => {
	const requestParams = applyTransform(params, [
		merge(getDefaultGetParams()),
		starToSearch('search'),
		// [Claude] the register filters of ui-datalist, by the names of the contract
		(params: ApiParams) => ({
			...params,
			q: params.q ?? params.search,
			team_id: params.team,
			state: params.workingScheduleState,
		}),
		sanitizeToWire(listParamsToSend),
	]);

	try {
		const response =
			await getWorkingScheduleService().workingScheduleServiceSearchWorkingSchedule(
				requestParams,
			);
		const { items, next } = applyTransform(response.data, [
			snakeToCamel(),
			merge(getDefaultGetListResponse()),
		]);
		return {
			items: items as WfmWorkingSchedule[],
			next,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getWorkingSchedule = async ({ itemId: id }: GetItemParams) => {
	try {
		const response =
			await getWorkingScheduleService().workingScheduleServiceReadWorkingSchedule(
				String(id),
			);
		return applyTransform(response.data, [
			snakeToCamel(),
			itemResponseHandler,
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const addWorkingSchedule = async ({ itemInstance }: AddItemParams) => {
	try {
		const response =
			await getWorkingScheduleService().workingScheduleServiceCreateWorkingSchedule(
				{
					item: toWireItem(itemInstance),
				},
			);
		return applyTransform(response.data, [
			snakeToCamel(),
			itemResponseHandler,
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

/**
 * [Claude] The header of a draft; the server ignores blockOutsideActivity here.
 */
const updateWorkingSchedule = async ({
	itemInstance,
	itemId: id,
}: UpdateItemParams) => {
	try {
		const response =
			await getWorkingScheduleService().workingScheduleServiceUpdateWorkingSchedule(
				String(id),
				{
					item: toWireItem(itemInstance),
				},
			);
		return applyTransform(response.data, [
			snakeToCamel(),
			itemResponseHandler,
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const updateWorkingScheduleBlockOutsideActivity = async ({
	itemId: id,
	blockOutsideActivity,
	etag,
}: {
	itemId: string;
	blockOutsideActivity: boolean;
	etag: string;
}) => {
	try {
		const response =
			await getWorkingScheduleService().workingScheduleServiceUpdateWorkingScheduleBlockOutsideActivity(
				String(id),
				{
					block_outside_activity: blockOutsideActivity,
					etag,
				},
			);
		return applyTransform(response.data, [
			snakeToCamel(),
			itemResponseHandler,
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const deleteWorkingSchedule = async ({ id }: DeleteItemParams) => {
	try {
		const response =
			await getWorkingScheduleService().workingScheduleServiceDeleteWorkingSchedule(
				String(id),
			);
		return applyTransform(response.data, []);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

/** [Claude] The schedule and the shown days: the query of `forecast` and `planned`. */
interface GetWorkingSchedulePeriodParams extends GetItemParams {
	date: WfmDateRange;
}

/** [Claude] How many agents each hour of the period needs (the team's forecast procedure); a team without one gets no hours. */
const getWorkingScheduleForecast = async ({
	itemId: id,
	date,
}: GetWorkingSchedulePeriodParams) => {
	try {
		const response =
			await getWorkingScheduleService().workingScheduleServiceReadWorkingScheduleForecast(
				String(id),
				{
					'date.from': date.from,
					'date.to': date.to,
				},
			);
		return applyTransform<WfmReadWorkingScheduleForecastResponse>(
			response.data,
			[
				snakeToCamel(),
			],
		);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

/** [Claude] How many agents are on a shift and not on a pause: per day and per 15 minutes. */
const getWorkingSchedulePlanned = async ({
	itemId: id,
	date,
}: GetWorkingSchedulePeriodParams) => {
	try {
		const response =
			await getWorkingScheduleService().workingScheduleServiceReadWorkingSchedulePlanned(
				String(id),
				{
					'date.from': date.from,
					'date.to': date.to,
				},
			);
		return applyTransform<WfmReadWorkingSchedulePlannedResponse>(
			response.data,
			[
				snakeToCamel(),
			],
		);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export const WorkingSchedulesAPI = {
	getForecast: getWorkingScheduleForecast,
	getPlanned: getWorkingSchedulePlanned,
	getList: getWorkingSchedulesList,
	get: getWorkingSchedule,
	add: addWorkingSchedule,
	update: updateWorkingSchedule,
	updateBlockOutsideActivity: updateWorkingScheduleBlockOutsideActivity,
	delete: deleteWorkingSchedule,
};
