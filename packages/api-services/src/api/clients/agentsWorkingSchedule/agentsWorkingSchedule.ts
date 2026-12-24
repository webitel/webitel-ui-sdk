import type { WfmAgentWorkingSchedule } from '@webitel/api-services/gen/models';
import { getAgentWorkingScheduleService } from '../../../gen-wire';
import { getDefaultGetListResponse, getDefaultGetParams } from '../../defaults';
import {
	applyTransform,
	merge,
	notify,
	sanitizeToWire,
	snakeToCamel,
} from '../../transformers';
import type { ApiParams } from '../_shared/types';

const listParamsToSend = [
	'page',
	'size',
];

/**
 * [Claude] The agents of a working schedule with their days; the list is nested in the schedule's card.
 */
const getAgentsWorkingScheduleList = async ({
	parentId,
	...params
}: ApiParams) => {
	const requestParams = applyTransform(params, [
		merge(getDefaultGetParams()),
		sanitizeToWire(listParamsToSend),
	]);

	try {
		const response =
			await getAgentWorkingScheduleService().agentWorkingScheduleServiceSearchAgentsWorkingSchedule(
				String(parentId),
				requestParams,
			);
		const { items, next } = applyTransform(response.data, [
			snakeToCamel(),
			merge(getDefaultGetListResponse()),
		]);
		return {
			items: items as WfmAgentWorkingSchedule[],
			next,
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
