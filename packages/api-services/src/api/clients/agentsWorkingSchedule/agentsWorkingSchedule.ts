import type {
	AgentWorkingScheduleServiceSearchAgentsWorkingScheduleParams,
	WfmAgentWorkingSchedule,
	WfmDateRange,
	WfmSearchAgentsWorkingScheduleResponse,
} from '@webitel/api-services/gen/models';
import { getShallowFieldsToSendFromZodSchema } from '@webitel/api-services/gen/utils';
import {
	AgentWorkingScheduleServiceSearchAgentsWorkingScheduleQueryParams,
	getAgentWorkingScheduleService,
} from '../../../gen-wire';
import { getDefaultGetListResponse, getDefaultGetParams } from '../../defaults';
import {
	applyTransform,
	camelToSnake,
	merge,
	notify,
	sanitizeToWire,
	snakeToCamel,
} from '../../transformers';
import type { ApiId } from '../_shared/types';

/** [Claude] `parentId` — the schedule (the list is nested in its card); `date` — the period, as the datalist's `date` filter gives it. */
type GetAgentsWorkingScheduleListParams = Omit<
	AgentWorkingScheduleServiceSearchAgentsWorkingScheduleParams,
	'dateFrom' | 'dateTo'
> & {
	parentId: ApiId;
	date?: WfmDateRange;
};

/** [Claude] What the search answers beside the agents: the datalist store keeps it as `aggs`. */
export type AgentsWorkingScheduleListAggs = Pick<
	WfmSearchAgentsWorkingScheduleResponse,
	'total' | 'calendar' | 'holidays'
>;

/**
 * [Claude] The agents of a working schedule with their days; the list is nested in the schedule's card.
 */
const getAgentsWorkingScheduleList = async ({
	parentId,
	...params
}: GetAgentsWorkingScheduleListParams) => {
	const requestParams = applyTransform(params, [
		merge(getDefaultGetParams()),
		({
			date,
			...rest
		}: Omit<GetAgentsWorkingScheduleListParams, 'parentId'>) => ({
			...rest,
			'date.from': date?.from,
			'date.to': date?.to,
		}),
		sanitizeToWire(
			getShallowFieldsToSendFromZodSchema(
				AgentWorkingScheduleServiceSearchAgentsWorkingScheduleQueryParams,
			),
		),
		camelToSnake(),
	]);

	try {
		const response =
			await getAgentWorkingScheduleService().agentWorkingScheduleServiceSearchAgentsWorkingSchedule(
				String(parentId),
				requestParams,
			);
		const { items, next, total, calendar, holidays } = applyTransform(
			response.data,
			[
				snakeToCamel(),
				merge(getDefaultGetListResponse()),
			],
		) as WfmSearchAgentsWorkingScheduleResponse;
		return {
			items: items as WfmAgentWorkingSchedule[],
			next,
			aggs: {
				total,
				calendar,
				holidays,
			} satisfies AgentsWorkingScheduleListAggs,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export const AgentsWorkingScheduleAPI = {
	getList: getAgentsWorkingScheduleList,
};
