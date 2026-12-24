import type {
	DownloadCallScreenrecordingArchiveParams,
	ListCallExportsParams,
	ListScreenrecordingExportsParams,
} from '@webitel/api-services/gen/models';
import { getShallowFieldsToSendFromZodSchema } from '@webitel/api-services/gen/utils';
import {
	CreateCallExportBody,
	CreateScreenrecordingExportBody,
	DownloadCallArchiveQueryParams,
	DownloadCallScreenrecordingArchiveQueryParams,
	DownloadPdfArchiveQueryParams,
	DownloadScreenrecordingArchiveQueryParams,
	DownloadScreenshotArchiveQueryParams,
	getPdfService,
	ListCallExportsQueryParams,
	ListScreenrecordingExportsQueryParams,
} from '../../../gen-wire';
import type {
	ListCallExportsParams as ListCallExportsWireParams,
	ListScreenrecordingExportsParams as ListScreenrecordingExportsWireParams,
} from '../../../gen-wire/_models';
import type {
	DatetimeRangeValue,
	NormalizeDatetimeValueParam,
} from '../../../scripts';
import { normalizeDatetimeRange } from '../../../scripts';
import { getDefaultGetListResponse, getDefaultGetParams } from '../../defaults';
import {
	applyTransform,
	camelToSnake,
	merge,
	notify,
	sanitizeToWire,
	snakeToCamel,
} from '../../transformers';
import type { ApiId, ApiParams } from '../_shared/types';

const createScreenrecordingExport = async ({
	agentId,
	itemInstance,
}: {
	agentId: ApiId;
	itemInstance: ApiParams;
}) => {
	const item = applyTransform(itemInstance, [
		sanitizeToWire(
			getShallowFieldsToSendFromZodSchema(CreateScreenrecordingExportBody),
		),
		camelToSnake(),
	]);

	try {
		const response = await getPdfService().createScreenrecordingExport(
			String(agentId),
			item,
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

const listScreenrecordingExports = async (
	params: ListScreenrecordingExportsParams & {
		agentId: ApiId;
		/** the datalist store's uploadedAt date-range filter sends this combined value */
		uploadedAt?: DatetimeRangeValue | NormalizeDatetimeValueParam;
	},
) => {
	const { uploadedAt, ...restParams } = params;
	const normalizedUploadedAt = normalizeDatetimeRange(uploadedAt);

	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		ListScreenrecordingExportsQueryParams,
	);

	const requestParams = applyTransform<ListScreenrecordingExportsWireParams>(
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
		const response = await getPdfService().listScreenrecordingExports(
			String(params.agentId),
			requestParams,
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

const createCallExport = async ({
	callId,
	itemInstance,
}: {
	callId: ApiId;
	itemInstance: ApiParams;
}) => {
	const item = applyTransform(itemInstance, [
		sanitizeToWire(getShallowFieldsToSendFromZodSchema(CreateCallExportBody)),
		camelToSnake(),
	]);

	try {
		const response = await getPdfService().createCallExport(
			String(callId),
			item,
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

const listCallExports = async (
	params: ListCallExportsParams & {
		callId: ApiId;
	},
) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		ListCallExportsQueryParams,
	);

	const requestParams = applyTransform<ListCallExportsWireParams>(params, [
		merge(getDefaultGetParams()),
		sanitizeToWire(fieldsToSend),
		camelToSnake(),
	]);

	try {
		const response = await getPdfService().listCallExports(
			String(params.callId),
			requestParams,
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

const downloadCallArchive = async ({
	callId,
	fileIds,
}: {
	callId: ApiId;
	fileIds?: (string | number)[];
}) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		DownloadCallArchiveQueryParams,
	);

	const params = applyTransform(
		{
			fileIds,
		},
		[
			sanitizeToWire(fieldsToSend),
			camelToSnake(),
		],
	);

	try {
		return await getPdfService().downloadCallArchive(String(callId), params, {
			responseType: 'blob',
		});
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const downloadCallScreenrecordingArchive = async ({
	callId,
	fileIds,
	from,
	to,
}: DownloadCallScreenrecordingArchiveParams & {
	callId: ApiId;
}) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		DownloadCallScreenrecordingArchiveQueryParams,
	);

	const params = applyTransform(
		{
			fileIds,
			from,
			to,
		},
		[
			sanitizeToWire(fieldsToSend),
			camelToSnake(),
		],
	);

	try {
		return await getPdfService().downloadCallScreenrecordingArchive(
			String(callId),
			params,
			{
				responseType: 'blob',
			},
		);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const downloadScreenrecordingArchive = async ({
	agentId,
	fileIds,
	from,
	to,
}: {
	agentId: ApiId;
	fileIds?: (string | number)[];
	from?: string | number;
	to?: string | number;
}) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		DownloadScreenrecordingArchiveQueryParams,
	);

	const params = applyTransform(
		{
			fileIds,
			from,
			to,
		},
		[
			sanitizeToWire(fieldsToSend),
			camelToSnake(),
		],
	);

	try {
		return await getPdfService().downloadScreenrecordingArchive(
			String(agentId),
			params,
			{
				responseType: 'blob',
			},
		);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const downloadScreenshotArchive = async ({
	agentId,
	fileIds,
	from,
	to,
}: {
	agentId: ApiId;
	fileIds?: (string | number)[];
	from?: string | number;
	to?: string | number;
}) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		DownloadScreenshotArchiveQueryParams,
	);

	const params = applyTransform(
		{
			fileIds,
			from,
			to,
		},
		[
			sanitizeToWire(fieldsToSend),
			camelToSnake(),
		],
	);

	try {
		return await getPdfService().downloadScreenshotArchive(
			String(agentId),
			params,
			{
				responseType: 'blob',
			},
		);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const downloadPdfArchive = async ({
	agentId,
	fileIds,
	from,
	to,
}: {
	agentId: ApiId;
	fileIds?: (string | number)[];
	from?: string | number;
	to?: string | number;
}) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		DownloadPdfArchiveQueryParams,
	);

	const params = applyTransform(
		{
			fileIds,
			from,
			to,
		},
		[
			sanitizeToWire(fieldsToSend),
			camelToSnake(),
		],
	);

	try {
		return await getPdfService().downloadPdfArchive(String(agentId), params, {
			responseType: 'blob',
		});
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const deleteExport = async (id: ApiId) => {
	try {
		const response = await getPdfService().deleteExport(String(id));
		return applyTransform(response.data, [
			snakeToCamel(),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export const PdfServicesAPI = {
	createScreenrecordingExport,
	getList: listScreenrecordingExports,
	createCallExport,
	listCallExports,
	downloadCallArchive,
	downloadCallScreenrecordingArchive,
	downloadScreenrecordingArchive,
	downloadScreenshotArchive,
	downloadPdfArchive,
	delete: deleteExport,
};
