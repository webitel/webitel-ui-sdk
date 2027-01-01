import type {
	ExportMembersParams,
	SearchMemberInQueueParams,
} from '@webitel/api-services/gen/models';
import { getShallowFieldsToSendFromZodSchema } from '@webitel/api-services/gen/utils';
import { queueMemberSchema } from '@webitel/api-services/validations';
import { cloneDeep } from 'lodash-es';
import { getMemberService } from '../../../gen-wire';
import { normalizeDatetimeRange } from '../../../scripts';
import { getDefaultGetListResponse, getDefaultGetParams } from '../../defaults';
import {
	applyTransform,
	camelToSnake,
	merge,
	notify,
	notifyServerError,
	sanitizeToWire,
	snakeToCamel,
	starToSearch,
} from '../../transformers';
import type { ApiRequestOptions } from '../../types';
import type {
	ApiId,
	ApiParams,
	NestedAddItemParams,
	NestedDeleteItemParams,
	NestedGetItemParams,
	NestedUpdateItemParams,
} from '../_shared/types';
import {
	mapResetMembersFilters,
	mapResetMembersQuantityFilters,
} from './scripts/mapResetMembersFilters';

/** `variables` is a user-keyed map; its keys must survive case conversion. */
const doNotConvertKeys = [
	'variables',
];

const fieldsToSend = [
	...getShallowFieldsToSendFromZodSchema(queueMemberSchema),
	// injected by preRequestHandler; not part of the form, so not in the schema
	'queueId',
];

const defaultSingleObjectCommunication = {
	destination: '',
	display: '',
	priority: 0,
	type: {},
	resource: {},
	description: '',
	dtmf: '',
};

const mapDefaultCommunications = (item: ApiParams) => {
	const copy = cloneDeep(item);
	return copy.communications
		? copy.communications.map((comm: ApiParams) => ({
				...defaultSingleObjectCommunication,
				...comm,
			}))
		: [];
};

/**
 * NB: communications are deliberately sent whole rather than through a
 * field whitelist. The original code looked like it whitelisted them, but
 * called the curried `sanitize` with two arguments, so it built a function and
 * threw it away — communications have always gone out complete. Applying the
 * whitelist now would strip each communication's `id`, which the backend needs
 * to update rather than recreate them.
 */
const preRequestHandler = (item: ApiParams) => {
	const copy = cloneDeep(item);
	const variables = (copy.variables ?? []).reduce(
		(acc: ApiParams, variable: ApiParams) => {
			if (!variable.key) return acc;
			acc[variable.key] = variable.value;
			return acc;
		},
		{},
	);
	return {
		...copy,
		variables,
	};
};

/**
 * [Claude] Back to the card's shape: `variables` as key/value pairs and
 * communications filled with defaults. Applied to add/update responses too —
 * the card store takes those as the new item, so a raw map there renders the
 * variables tab empty after save.
 * [WTEL-10587](https://webitel.atlassian.net/browse/WTEL-10587)
 */
const itemResponseHandler = (response: ApiParams) => {
	const copy = cloneDeep(response);
	let variables: ApiParams[] = [];
	if (copy.variables) {
		variables = Object.keys(copy.variables).map((key) => ({
			key,
			value: copy.variables[key],
		}));
	}
	const communications = mapDefaultCommunications(copy);
	return {
		...response,
		priority: copy.priority ?? 0,
		variables,
		communications,
	};
};

const getMembersList = async (params: ApiParams) => {
	const listHandler = (items: ApiParams[]) => {
		const copy = cloneDeep(items);
		return copy.map((item: ApiParams) => ({
			...item,
			priority: item.priority ?? 0,
			communications: applyTransform(item, [
				mapDefaultCommunications,
			]),
		}));
	};

	const {
		page,
		size,
		search,
		sort,
		fields,
		id,
		parentId,
		createdAt,
		offeringAt,
		bucket,
		memberPriority,
		stopCause,
		agent,
		attempts,
		name,
		destination,
	} = applyTransform(params, [
		merge(getDefaultGetParams()),
		({ createdAt, offeringAt, from, to, cause, stopCause, ...rest }) => ({
			...rest,
			createdAt: normalizeDatetimeRange(
				createdAt ??
					(from != null || to != null
						? {
								from,
								to,
							}
						: undefined),
			),
			offeringAt: normalizeDatetimeRange(offeringAt),
			stopCause: stopCause ?? cause,
		}),
		starToSearch('search'),
	]);

	try {
		/*
		 the range filters are protobuf nested messages and only bind as dotted
		 keys (`created_at.from`); the generated type's `createdAtFrom` is
		 ignored by the backend. Kept as a variable, not an inline literal, so
		 TS's excess-property check doesn't flag the dotted keys against that
		 type.
		 */
		const requestParams = {
			page,
			size,
			// the generated param is `q`; `search` is what the datalist store sends
			q: search,
			sort,
			fields,
			id,
			bucket_id: bucket,
			stop_cause: stopCause,
			agent_id: agent,
			'created_at.from': createdAt?.from,
			'created_at.to': createdAt?.to,
			'offering_at.from': offeringAt?.from,
			'offering_at.to': offeringAt?.to,
			'priority.from': memberPriority?.from,
			'priority.to': memberPriority?.to,
			'attempts.from': attempts?.from,
			'attempts.to': attempts?.to,
			name,
			destination,
		} as SearchMemberInQueueParams;
		const response = await getMemberService().searchMemberInQueue(
			Number(parentId),
			requestParams,
		);
		const { items, next } = applyTransform(response.data, [
			snakeToCamel(doNotConvertKeys),
			merge(getDefaultGetListResponse()),
		]);
		return {
			items: applyTransform(items, [
				listHandler,
			]),
			next,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getMemberCommunications = async (
	{
		parentId,
		memberId,
		page,
		size,
		sort,
		fields,
	}: ApiParams & {
		parentId: ApiId;
		memberId: ApiId;
	},
	{ signal }: ApiRequestOptions = {},
) => {
	try {
		const response = await getMemberService().searchMemberCommunication(
			String(parentId),
			String(memberId),
			{
				page,
				size,
				sort,
				fields,
			},
			{
				signal,
			},
		);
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

/**
 * Streamed CSV/XLSX export of the current filter set. Returns the raw axios
 * response with an unread Blob body — the caller passes it to the shared
 * `downloadFile` script to save it, same as PdfServicesAPI.downloadCallArchive.
 */
const exportMembers = async ({
	parentId,
	format,
	separator,
	...filters
}: ApiParams & {
	parentId: ApiId;
}) => {
	const {
		search,
		sort,
		fields,
		id,
		createdAt,
		offeringAt,
		bucket,
		memberPriority,
		stopCause,
		agent,
		attempts,
		name,
		destination,
	} = applyTransform(filters, [
		({ createdAt, offeringAt, from, to, cause, stopCause, ...rest }) => ({
			...rest,
			createdAt: normalizeDatetimeRange(
				createdAt ??
					(from != null || to != null
						? {
								from,
								to,
							}
						: undefined),
			),
			offeringAt: normalizeDatetimeRange(offeringAt),
			stopCause: stopCause ?? cause,
		}),
		starToSearch('search'),
	]);

	try {
		const requestParams = {
			q: search,
			sort,
			fields,
			id,
			bucket_id: bucket,
			stop_cause: stopCause,
			agent_id: agent,
			'created_at.from': createdAt?.from,
			'created_at.to': createdAt?.to,
			'offering_at.from': offeringAt?.from,
			'offering_at.to': offeringAt?.to,
			'priority.from': memberPriority?.from,
			'priority.to': memberPriority?.to,
			'attempts.from': attempts?.from,
			'attempts.to': attempts?.to,
			name,
			destination,
			format,
			separator,
		} as ExportMembersParams;
		const response = await getMemberService().exportMembers(
			Number(parentId),
			requestParams,
			{
				responseType: 'blob',
			},
		);
		return {
			response,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getMember = async ({ parentId, itemId: id }: NestedGetItemParams) => {
	try {
		const response = await getMemberService().readMember(
			String(parentId),
			String(id),
		);
		return applyTransform(response.data, [
			snakeToCamel(doNotConvertKeys),
			itemResponseHandler,
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const addMember = async ({ parentId, itemInstance }: NestedAddItemParams) => {
	const item = applyTransform(itemInstance, [
		preRequestHandler,
		sanitizeToWire(fieldsToSend),
		camelToSnake(doNotConvertKeys),
	]);
	try {
		const response = await getMemberService().createMember(
			String(parentId),
			item,
		);
		return applyTransform(response.data, [
			snakeToCamel(doNotConvertKeys),
			itemResponseHandler,
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const updateMember = async ({
	itemInstance,
	itemId: id,
	parentId,
}: NestedUpdateItemParams) => {
	const body = applyTransform(itemInstance, [
		preRequestHandler,
		sanitizeToWire(fieldsToSend),
		camelToSnake(doNotConvertKeys),
	]);
	try {
		const response = await getMemberService().updateMember(
			String(parentId),
			String(id),
			body,
		);
		return applyTransform(response.data, [
			snakeToCamel(doNotConvertKeys),
			itemResponseHandler,
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const deleteMember = async ({ parentId, id }: NestedDeleteItemParams) => {
	try {
		const response = await getMemberService().deleteMember(
			String(parentId),
			String(id),
		);
		return applyTransform(response.data, []);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

/**
 * How many members the current filter set would reset. A GET, so the nested
 * range messages go out as dotted query keys — see mapResetMembersQuantityFilters.
 */
const getMembersQuantity = async ({
	parentId,
	filters,
}: {
	parentId: ApiId;
	filters?: ApiParams;
}) => {
	const params = applyTransform(filters, [
		mapResetMembersQuantityFilters,
		starToSearch('q'),
	]);

	try {
		const response = await getMemberService().resetMembersCount(
			String(parentId),
			params,
		);
		// int64, so the service types it as a string
		return Number(response?.data?.count ?? 0);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const resetMembers = async ({
	parentId,
	filters,
}: {
	parentId: ApiId;
	filters?: ApiParams;
}) => {
	const body = applyTransform(filters, [
		mapResetMembersFilters,
		starToSearch('q'),
	]);

	try {
		const response = await getMemberService().resetMembers(
			String(parentId),
			body,
		);
		return applyTransform(response.data, [
			snakeToCamel(doNotConvertKeys),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const resetActiveAttempts = async (body: ApiParams) => {
	try {
		const response = await getMemberService().resetActiveAttempts(body);
		return applyTransform(response.data, []);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

/** CSV import. Not part of the ApiModule contract — called straight from the popup. */
const addMembersBulk = async ({
	parentId,
	fileName,
	items,
	// [Claude] imports save in chunks and show one "imported" toast themselves, so they turn it off (WTEL-10817)
	notifySuccess = true,
	// [Claude] imports show their own localized error, so they turn off the toast for network errors (WTEL-11052)
	notifyNetworkError = true,
}: {
	notifyNetworkError?: boolean;
	parentId: ApiId;
	fileName: string;
	items: ApiParams[];
	notifySuccess?: boolean;
}) => {
	const body = {
		parentId,
		fileName,
		items,
	};
	try {
		const response = await getMemberService().createMemberBulk(
			String(parentId),
			body,
		);
		if (!notifySuccess) {
			return applyTransform(response.data, [
				snakeToCamel(doNotConvertKeys),
			]);
		}
		return applyTransform(response.data, [
			snakeToCamel(doNotConvertKeys),
			notify(({ callback }: ApiParams) =>
				callback({
					type: 'success',
					text: 'Successfully added',
				}),
			),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notifyNetworkError ? notify : notifyServerError,
		]);
	}
};

/**
 * Deletes by explicit ids, or by the current filter set when `id` is omitted.
 * `withoutMembers: true` is carried over from the original as-is.
 */
const deleteMembersBulk = async ({
	parentId,
	id,
	filters = {},
}: {
	parentId: ApiId;
	id?: ApiId[];
	filters?: ApiParams;
}) => {
	const created = normalizeDatetimeRange(
		filters.createdAt ??
			(filters.from != null || filters.to != null
				? {
						from: filters.from,
						to: filters.to,
					}
				: undefined),
	);

	let body: ApiParams = {
		id,
		q: filters.search,
		createdAt: created?.from || created?.to ? created : undefined,
		priority: filters.memberPriority ?? filters.priority,
		stopCause: filters.stopCause ?? filters.cause,
		bucketId: filters.bucket,
		withoutMembers: true,
	};

	body = applyTransform(body, [
		camelToSnake(),
	]);

	try {
		const response = await getMemberService().deleteMembers(
			String(parentId),
			body,
		);
		return applyTransform(response.data, []);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export const QueueMembersAPI = {
	getList: getMembersList,
	getCommunications: getMemberCommunications,
	exportMembers,
	getQuantity: getMembersQuantity,
	get: getMember,
	add: addMember,
	addBulk: addMembersBulk,
	update: updateMember,
	delete: deleteMember,
	deleteBulk: deleteMembersBulk,
	resetMembers,
	resetActiveAttempts,
};
