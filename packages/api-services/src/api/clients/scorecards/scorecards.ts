import { getShallowFieldsToSendFromZodSchema } from '@webitel/api-services/gen/utils';
import {
	getScorecardService,
	SearchScorecardsQueryParams,
} from '../../../gen-wire';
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
import type { ApiParams, GetItemParams } from '../_shared/types';

const getScorecardsList = async (params: ApiParams) => {
	const requestParams = applyTransform(params, [
		merge(getDefaultGetParams()),
		starToSearch('search'),
		(params: ApiParams) => ({
			...params,
			q: params.q ?? params.search,
		}),
		sanitizeToWire(
			getShallowFieldsToSendFromZodSchema(SearchScorecardsQueryParams),
		),
		camelToSnake(),
	]);

	try {
		const response =
			await getScorecardService().searchScorecards(requestParams);
		const { items, next } = applyTransform(response.data, [
			snakeToCamel(),
			merge(getDefaultGetListResponse()),
		]);
		return {
			items,
			next,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getScorecard = async ({ itemId: id }: GetItemParams) => {
	try {
		const response = await getScorecardService().readScorecard(String(id));
		return applyTransform(response.data, [
			snakeToCamel(),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getScorecardsLookup = (params: ApiParams) =>
	getScorecardsList({
		...params,
		fields: params.fields || [
			'id',
			'name',
		],
	});

export const ScorecardsAPI = {
	getList: getScorecardsList,
	get: getScorecard,
	getLookup: getScorecardsLookup,
};
