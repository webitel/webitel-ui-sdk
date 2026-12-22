import { getShallowFieldsToSendFromZodSchema } from '@webitel/api-services/gen/utils';
import { cloneDeep } from 'lodash-es';

import { UserStatus } from '../../../enums';
import { getUsers, SearchUsersQueryParams } from '../../../gen-wire';
import {
	getDefaultGetListResponse,
	getDefaultGetParams,
	getDefaultInstance,
} from '../../defaults';
import {
	addQueryParamsToUrl,
	applyTransform,
	camelToSnake,
	generateUrl,
	merge,
	mergeEach,
	notify,
	notifyServerError,
	sanitize,
	sanitizeToWire,
	snakeToCamel,
} from '../../transformers';
import { encodePathParam } from '../../url/requestUrl';
import { generatePermissionsApi } from '../_shared/generatePermissionsApi';
import type {
	AddItemParams,
	ApiParams,
	DeleteItemParams,
	GetItemParams,
	PatchItemParams,
	UpdateItemParams,
} from '../_shared/types';

const instance = getDefaultInstance();

const baseUrl = '/users';
const fieldsToSend = [
	'name',
	'username',
	'password',
	'extension',
	'status',
	'note',
	'roles',
	'license',
	'devices',
	'device',
	'profile',
	'email',
	'contact',
	'chatName',
	// bound by the client's user form; `force_password_change` on ApiInputUser
	'forcePasswordChange',
];

const presenceListFields = [
	'presence.status',
	'dnd',
];

const toWireListFields = (fields?: string[]) =>
	fields && [
		...new Set(
			fields.map((field) =>
				presenceListFields.includes(field) ? 'presence' : field,
			),
		),
	];

const mapUserStatusToWire = ({ userStatus, ...params }: ApiParams) =>
	userStatus === UserStatus.Deactivated
		? {
				...params,
				deleted: true,
			}
		: params;

const DeletedAt = {
	Deactivated: '1',
	Active: '0',
} as const;

const withDeactivated = (item: ApiParams) => ({
	...item,
	deactivated: Boolean(item.deletedAt && item.deletedAt !== DeletedAt.Active),
});

const getUsersList = async (params: ApiParams) => {
	const listFieldsToSend = getShallowFieldsToSendFromZodSchema(
		SearchUsersQueryParams,
	);

	const defaultObject = {
		name: '',
		status: '',
		state: true,
		dnd: false,
	};

	const url = applyTransform(params, [
		merge(getDefaultGetParams()),
		(params) => ({
			...params,
			q: params.q ?? params.search,
			fields: toWireListFields(params.fields),
		}),
		mapUserStatusToWire,
		sanitizeToWire(listFieldsToSend),
		camelToSnake(),
		generateUrl(baseUrl),
	]);
	try {
		const response = await instance.get(url);
		const { items, next } = applyTransform(response.data, [
			snakeToCamel([
				'profile',
			]),
			merge(getDefaultGetListResponse()),
		]);
		return {
			items: applyTransform(items, [
				mergeEach(defaultObject),
				(items: ApiParams[]) => items.map(withDeactivated),
			]),
			next,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const userItemDefaultObject = {
	roles: [],
	license: [],
	devices: [],
	device: {},
	generateDevice: false,
	variables: [
		{
			key: '',
			value: '',
		},
	],
};

// [Claude] shared by get/add/update: the card shows the add/update response without re-fetching the user
const itemResponseHandler = (item: ApiParams) => {
	const copy = cloneDeep(item);
	if (copy.license) {
		copy.license.forEach((item: ApiParams) => {
			item.name = item.prod;
		});
	}
	if (copy.profile) {
		copy.variables = Object.keys(copy.profile).map((key) => ({
			key,
			value: copy.profile[key],
		}));
	} else {
		copy.variables = [
			{
				key: '',
				value: '',
			},
		];
	}
	return withDeactivated(copy);
};

// [Claude] add/update responses echo license as `{ id }` only (see preRequestHandler) — take names from the sent item
const restoreLicenseNames =
	(sentLicense: ApiParams[] = []) =>
	(item: ApiParams) => ({
		...item,
		license: item.license.map((license: ApiParams) => ({
			...license,
			name:
				license.name ?? sentLicense.find(({ id }) => id === license.id)?.name,
		})),
	});

const getUser = async ({ itemId: id }: GetItemParams) => {
	const url = `${baseUrl}/${encodePathParam(id)}`;

	try {
		const response = await instance.get(url);
		return applyTransform(response.data, [
			snakeToCamel([
				'profile',
			]),
			merge(userItemDefaultObject),
			itemResponseHandler,
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const preRequestHandler = (item: ApiParams) => {
	const copy = cloneDeep(item);
	if (item.device && !item.device.id) copy.device = undefined;

	if (copy.roles)
		copy.roles.forEach((copy: ApiParams) => {
			copy.text = undefined;
		});

	if (copy.devices)
		copy.devices.forEach((copy: ApiParams) => {
			copy.text = undefined;
		});
	if (copy.license) {
		copy.license = copy.license.map((copy: ApiParams) => ({
			id: copy.id,
		}));
	}
	copy.profile = {};
	if (copy.variables) {
		copy.variables.forEach((variable: ApiParams) => {
			copy.profile[variable.key] = variable.value;
		});
	}
	return copy;
};

const addUser = async ({
	itemInstance,
	// [Claude] imports show their own localized error, so they turn off the toast for network errors (WTEL-11052)
	notifyNetworkError = true,
}: AddItemParams & {
	notifyNetworkError?: boolean;
}) => {
	const item = applyTransform(itemInstance, [
		preRequestHandler,
		sanitize(fieldsToSend),
		camelToSnake([
			'profile',
		]),
		(item: ApiParams) =>
			itemInstance.deactivated
				? {
						...item,
						deleted_at: DeletedAt.Deactivated,
					}
				: item,
	]);
	const url = applyTransform(baseUrl, [
		addQueryParamsToUrl(
			itemInstance.generateDevice
				? [
						'generate_device=true',
					]
				: [],
		),
	]);
	try {
		const response = await instance.post(url, item);
		return applyTransform(response.data, [
			snakeToCamel([
				'profile',
			]),
			merge(userItemDefaultObject),
			itemResponseHandler,
			restoreLicenseNames(itemInstance.license),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notifyNetworkError ? notify : notifyServerError,
		]);
	}
};

const updateUser = async ({ itemInstance, itemId: id }: UpdateItemParams) => {
	const item = applyTransform(itemInstance, [
		preRequestHandler,
		sanitize(fieldsToSend),
		camelToSnake([
			'profile',
		]),
	]);

	const url = applyTransform(`${baseUrl}/${encodePathParam(id)}`, [
		addQueryParamsToUrl(
			itemInstance.generateDevice
				? [
						'generate_device=true',
					]
				: [],
		),
	]);
	try {
		const response = await instance.put(url, item);
		return applyTransform(response.data, [
			snakeToCamel([
				'profile',
			]),
			merge(userItemDefaultObject),
			itemResponseHandler,
			restoreLicenseNames(itemInstance.license),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const patchUser = async ({ changes, id }: PatchItemParams) => {
	const body = applyTransform(changes, [
		sanitize(fieldsToSend),
		camelToSnake([
			'profile',
		]),
	]);
	const url = `${baseUrl}/${encodePathParam(id)}`;
	try {
		const response = await instance.patch(url, body);
		return applyTransform(response.data, [
			snakeToCamel([
				'profile',
			]),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const setUserDeactivated = async ({
	id,
	deactivated,
}: {
	id: string;
	deactivated: boolean;
}) => {
	try {
		// [Claude] deleted_at is int64, so the generated ApiInputUser types it as a string
		await getUsers().updateUser2(
			id,
			{
				deleted_at: deactivated ? DeletedAt.Deactivated : DeletedAt.Active,
			},
			{
				fields: [
					'deleted_at',
				],
			},
		);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const patchUserPresence = async ({ changes, id }: PatchItemParams) => {
	const body = applyTransform(changes, [
		sanitize(fieldsToSend),
		camelToSnake([
			'profile',
		]),
	]);
	const url = `${baseUrl}/${encodePathParam(id)}/presence`;
	try {
		const response = await instance.patch(url, body);
		return applyTransform(response.data, [
			snakeToCamel([
				'profile',
			]),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const deleteUser = async ({ id }: DeleteItemParams) => {
	const url = `${baseUrl}/${encodePathParam(id)}?permanent=true`;
	// permanent=true for complete deletion
	try {
		const response = await instance.delete(url);
		return applyTransform(response.data, []);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getUsersLookup = (params: Parameters<typeof getUsersList>[0]) =>
	getUsersList({
		...params,
		fields: params.fields || [
			'id',
			'name',
		],
	});

const generateUserTotpUrl = async ({ id }: DeleteItemParams) => {
	const url = `${baseUrl}/${encodePathParam(id)}/2fa`;
	try {
		const response = await instance.post(url, {});
		return applyTransform(response.data, []);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const logoutUser = async ({ id }: DeleteItemParams) => {
	const url = `${baseUrl}/${encodePathParam(id)}/logout`;
	try {
		const response = await instance.post(url, {});
		return applyTransform(response.data, []);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const logoutMultipleUsers = async (selection: ApiParams[]) => {
	const url = `${baseUrl}/logout`;
	try {
		const response = await instance.post(url, {
			selection,
		});
		return applyTransform(response.data, []);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export const UsersAPI = {
	getList: getUsersList,
	get: getUser,
	add: addUser,
	patch: patchUser,
	update: updateUser,
	delete: deleteUser,
	getLookup: getUsersLookup,
	patchUserPresence,
	setUserDeactivated,
	generateTotpUrl: generateUserTotpUrl,
	logoutUser,
	logoutMultipleUsers,

	...generatePermissionsApi(baseUrl),
};
