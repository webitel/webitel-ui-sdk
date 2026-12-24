import type {
	AgentAbsenceServiceCreateAgentAbsenceBody,
	AgentAbsenceServiceSearchAgentsAbsencesParams,
	WfmSearchAgentsAbsencesResponse,
} from '@webitel/api-services/gen/models';
import { getShallowFieldsToSendFromZodSchema } from '@webitel/api-services/gen/utils';
import {
	AgentAbsenceServiceSearchAgentsAbsencesQueryParams,
	getAgentAbsenceService,
} from '../../../gen-wire';
import type {
	AgentAbsenceServiceCreateAgentAbsenceBody as AgentAbsenceCreateWireBody,
	AgentAbsenceServiceUpdateAgentAbsenceBody as AgentAbsenceUpdateWireBody,
} from '../../../gen-wire/_models';
import { getDefaultGetParams } from '../../defaults';
import {
	applyTransform,
	camelToSnake,
	merge,
	notify,
	sanitizeToWire,
	snakeToCamel,
	starToSearch,
} from '../../transformers';
import type { ApiId, ApiParams } from '../_shared/types';

/** [Claude] What the search answers beside the agents: the datalist store keeps it as `aggs`. */
export type AgentAbsenceListAggs = Pick<
	WfmSearchAgentsAbsencesResponse,
	'total'
>;

/**
 * [Claude] `params` by the datalist's filter names: `date` — the period, `{ from, to }`;
 * `team`, `supervisor`, `skill` — the chosen ids; `search` — the agent's name, by its start as the Webitel search does.
 */
const getAgentAbsenceList = async (params: ApiParams) => {
	const requestParams = applyTransform(params, [
		merge(getDefaultGetParams()),
		starToSearch('search'),
		({ date, team, supervisor, skill, search, ...rest }: ApiParams) => ({
			...rest,
			q: search,
			'date.from': date?.from,
			'date.to': date?.to,
			team_id: team,
			supervisor_id: supervisor,
			skill_id: skill,
		}),
		sanitizeToWire(
			getShallowFieldsToSendFromZodSchema(
				AgentAbsenceServiceSearchAgentsAbsencesQueryParams,
			),
		),
		camelToSnake(),
	]);

	try {
		const response =
			await getAgentAbsenceService().agentAbsenceServiceSearchAgentsAbsences(
				requestParams,
			);
		const { items, next, total } = applyTransform(response.data, [
			snakeToCamel(),
		]);
		return {
			items,
			next,
			aggs: {
				total,
			} satisfies AgentAbsenceListAggs,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export interface GetAgentAbsenceParams {
	agentId: ApiId;
	itemId: ApiId;
}

const getAgentAbsence = async ({
	agentId,
	itemId: id,
}: GetAgentAbsenceParams) => {
	try {
		const response =
			await getAgentAbsenceService().agentAbsenceServiceReadAgentAbsence(
				String(agentId),
				String(id),
			);
		return applyTransform(response.data, [
			snakeToCamel(),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export interface AddAgentAbsenceParams {
	agentId: ApiId;
	itemInstance: AgentAbsenceServiceCreateAgentAbsenceBody;
}

const addAgentAbsence = async ({
	agentId,
	itemInstance,
}: AddAgentAbsenceParams) => {
	const body = applyTransform<AgentAbsenceCreateWireBody>(itemInstance, [
		camelToSnake(),
	]);

	try {
		const response =
			await getAgentAbsenceService().agentAbsenceServiceCreateAgentAbsence(
				String(agentId),
				body,
			);
		return applyTransform(response.data, [
			snakeToCamel(),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export interface UpdateAgentAbsenceParams {
	agentId: ApiId;
	itemId: ApiId;
	itemInstance: AgentAbsenceServiceCreateAgentAbsenceBody;
}

const updateAgentAbsence = async ({
	agentId,
	itemInstance,
	itemId,
}: UpdateAgentAbsenceParams) => {
	const body = applyTransform<AgentAbsenceUpdateWireBody>(itemInstance, [
		camelToSnake(),
	]);

	try {
		const response =
			await getAgentAbsenceService().agentAbsenceServiceUpdateAgentAbsence(
				String(agentId),
				String(itemId),
				body,
			);
		return applyTransform(response.data, [
			snakeToCamel(),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export interface DeleteAgentAbsenceParams {
	id: ApiId;
	agentId: ApiId;
}

const deleteAgentAbsence = async ({
	id,
	agentId,
}: DeleteAgentAbsenceParams) => {
	try {
		const response =
			await getAgentAbsenceService().agentAbsenceServiceDeleteAgentAbsence(
				String(agentId),
				String(id),
			);
		return applyTransform(response.data, [
			snakeToCamel(),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getAgentAbsenceLookup = (
	params: AgentAbsenceServiceSearchAgentsAbsencesParams,
) => {
	return getAgentAbsenceList({
		...params,
		fields: params.fields || [
			'id',
			'name',
		],
	});
};

export const AgentAbsenceAPI = {
	getList: getAgentAbsenceList,
	get: getAgentAbsence,
	add: addAgentAbsence,
	update: updateAgentAbsence,
	delete: deleteAgentAbsence,
	getLookup: getAgentAbsenceLookup,
};
