import type {
	SearchFilesByCallParams,
	SearchFilesParams,
	SearchScreenRecordingsByAgentParams,
	SearchScreenRecordingsByCallParams,
	SearchScreenRecordingsParams,
} from '@webitel/api-services/gen/models';
import { getShallowFieldsToSendFromZodSchema } from '@webitel/api-services/gen/utils';
import {
	getFileService,
	SearchFilesByCallQueryParams,
	SearchFilesQueryParams,
	SearchScreenRecordingsByAgentQueryParams,
	SearchScreenRecordingsByCallQueryParams,
	SearchScreenRecordingsQueryParams,
} from '../../../gen-wire';
import type {
	SearchFilesByCallParams as SearchFilesByCallWireParams,
	SearchFilesParams as SearchFilesWireParams,
	SearchScreenRecordingsByAgentParams as SearchScreenRecordingsByAgentWireParams,
	SearchScreenRecordingsByCallParams as SearchScreenRecordingsByCallWireParams,
	SearchScreenRecordingsParams as SearchScreenRecordingsWireParams,
} from '../../../gen-wire/_models';
import type {
	DatetimeRangeValue,
	NormalizeDatetimeValueParam,
} from '../../../scripts';
import { normalizeDatetimeRange } from '../../../scripts';
import { getDefaultAxiosInstance } from '../../axios/genClient';
import { getDefaultGetListResponse, getDefaultGetParams } from '../../defaults';
import {
	applyTransform,
	camelToSnake,
	merge,
	notify,
	sanitizeToWire,
	snakeToCamel,
} from '../../transformers';
import { encodePathParam } from '../../url/requestUrl';
import type { ApiId } from '../_shared/types';

const getFilesList = async (
	params: SearchFilesParams & {
		search?: string;
	},
) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		SearchFilesQueryParams,
	);

	const requestParams = applyTransform<SearchFilesWireParams>(params, [
		merge(getDefaultGetParams()),
		sanitizeToWire(fieldsToSend),
		camelToSnake(),
	]);

	try {
		const response = await getFileService().searchFiles({
			...requestParams,
			q: requestParams.q || params.search,
		});
		const { items, next } = applyTransform(response.data, [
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

const deleteFiles = async (id: string | string[]) => {
	const ids = Array.isArray(id)
		? id
		: [
				id,
			];
	try {
		const response = await getFileService().deleteFiles({
			id: ids,
		});
		return applyTransform(response.data, [
			snakeToCamel(),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getScreenRecordingsByUser = async (
	params: SearchScreenRecordingsParams & {
		userId: ApiId;
		search?: string;
	},
) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		SearchScreenRecordingsQueryParams,
	);

	const requestParams = applyTransform<SearchScreenRecordingsWireParams>(
		params,
		[
			merge(getDefaultGetParams()),
			sanitizeToWire(fieldsToSend),
			camelToSnake(),
		],
	);

	try {
		const response = await getFileService().searchScreenRecordings(
			String(params.userId),
			{
				...requestParams,
				q: requestParams.q || params.search,
				fields: [
					'id',
					...(requestParams.fields ?? []),
				],
			},
		);
		const { items, next } = applyTransform(response.data, [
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

const deleteScreenRecordingsByUser = async ({
	userId,
	id,
}: {
	userId: ApiId;
	id: ApiId | ApiId[];
}) => {
	try {
		const response = await getFileService().deleteScreenRecordings(
			String(userId),
			Array.isArray(id)
				? id.map(String)
				: [
						String(id),
					],
			{},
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

const getScreenRecordingsByAgent = async (
	params: SearchScreenRecordingsByAgentParams & {
		agentId: ApiId;
		search?: string;
		/** the datalist store's uploadedAt date-range filter sends this combined value */
		uploadedAt?: DatetimeRangeValue | NormalizeDatetimeValueParam;
	},
) => {
	const { uploadedAt, ...restParams } = params;
	const normalizedUploadedAt = normalizeDatetimeRange(uploadedAt);

	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		SearchScreenRecordingsByAgentQueryParams,
	);

	const requestParams = applyTransform<SearchScreenRecordingsByAgentWireParams>(
		{
			...restParams,
			uploadedAtFrom:
				normalizedUploadedAt?.from == null
					? restParams.uploadedAtFrom
					: String(normalizedUploadedAt.from),
			uploadedAtTo:
				normalizedUploadedAt?.to == null
					? restParams.uploadedAtTo
					: String(normalizedUploadedAt.to),
		},
		[
			merge(getDefaultGetParams()),
			sanitizeToWire(fieldsToSend),
			camelToSnake(),
		],
	);

	try {
		const response = await getFileService().searchScreenRecordingsByAgent(
			String(params.agentId),
			{
				...requestParams,
				q: requestParams.q || params.search,
				fields: [
					'id',
					'view_name',
					'mime_type',
					...(requestParams.fields ?? []),
				],
			},
		);
		const { items, next } = applyTransform(response.data, [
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

const getScreenRecordingsByCall = async (
	params: SearchScreenRecordingsByCallParams & {
		callId: ApiId;
		search?: string;
	},
) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		SearchScreenRecordingsByCallQueryParams,
	);

	const requestParams = applyTransform<SearchScreenRecordingsByCallWireParams>(
		params,
		[
			merge(getDefaultGetParams()),
			sanitizeToWire(fieldsToSend),
			camelToSnake(),
		],
	);

	try {
		const response = await getFileService().searchScreenRecordingsByCall(
			String(params.callId),
			{
				...requestParams,
				q: requestParams.q || params.search,
				fields: [
					'id',
					'view_name',
					'mime_type',
					...(requestParams.fields ?? []),
				],
			},
		);
		const { items, next } = applyTransform(response.data, [
			merge(getDefaultGetListResponse()),
		]);
		return {
			items: applyTransform(items, [
				snakeToCamel(),
			]),
			next,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const deleteScreenRecordingsByAgent = async ({
	agentId,
	id,
}: {
	agentId: ApiId;
	id: ApiId | ApiId[];
}) => {
	try {
		const response = await getFileService().deleteScreenRecordingsByAgent(
			String(agentId),
			Array.isArray(id)
				? id.map(String)
				: [
						String(id),
					],
			{},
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

const getFilesListByCall = async (
	params: SearchFilesByCallParams & {
		callId: ApiId;
		search?: string;
	},
) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		SearchFilesByCallQueryParams,
	);

	const requestParams = applyTransform<SearchFilesByCallWireParams>(params, [
		merge(getDefaultGetParams()),
		sanitizeToWire(fieldsToSend),
		camelToSnake(),
	]);

	try {
		const response = await getFileService().searchFilesByCall(
			String(params.callId),
			{
				...requestParams,
				q: requestParams.q ?? params.search,
			},
		);

		const { items, next } = applyTransform(response.data, [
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
 * [Claude] Uploads files to an entity's storage (e.g. a case), one multipart request.
 * Hand-written: `/storage/file/{id}/upload` is absent from the OpenAPI spec orval reads.
 * Was `cli.storeFile(id, files, null, channel)` from webitel-sdk, which opened a websocket just for this POST.
 */
const uploadFiles = async ({
	id,
	files,
	channel,
}: {
	id: ApiId;
	files: File[];
	/** [Claude] upload channel as the endpoint expects it, e.g. `case` */
	channel?: string;
}) => {
	const formData = new FormData();
	for (const file of files) formData.append(file.name, file);

	try {
		const response = await getDefaultAxiosInstance().post(
			`/storage/file/${encodePathParam(id)}/upload`,
			formData,
			{
				params: channel
					? {
							channel,
						}
					: undefined,
			},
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

export const FileServicesAPI = {
	getList: getFilesList,
	upload: uploadFiles,
	delete: deleteFiles,
	getScreenRecordingsByUser,
	deleteScreenRecordingsByUser,
	getScreenRecordingsByAgent,
	getScreenRecordingsByCall,
	deleteScreenRecordingsByAgent,
	getListByCall: getFilesListByCall,
};
