import { ChatGatewayProvider } from '@webitel/api-services/enums';
import deepmerge from 'deepmerge';
import { cloneDeep } from 'lodash-es';
import {
	getDefaultGetListResponse,
	getDefaultGetParams,
	getDefaultInstance,
} from '../../defaults';
import {
	applyTransform,
	camelToSnake,
	generateUrl,
	merge,
	mergeEach,
	notify,
	sanitize,
	snakeToCamel,
	starToSearch,
	translateError,
} from '../../transformers';
import { encodePathParam } from '../../url/requestUrl';
import type {
	AddItemParams,
	ApiParams,
	DeleteItemParams,
	GetItemParams,
	PatchItemParams,
	UpdateItemParams,
} from '../_shared/types';
import { getChatGatewayDefaults } from './defaults/chatGatewayProviderDefaults';

const instance = getDefaultInstance();

const baseUrl = '/chat/bots';
const fieldsToSend = [
	'name',
	'uri',
	'flow',
	'enabled',
	'provider',
	'metadata',
	'updates',
];

const convertWebchatSeconds = (num: number) => `${num}s`;

const parseTimeoutSeconds = (item: ApiParams) =>
	item.includes('s') ? Number.parseInt(item.replace('/s', '/'), 10) : +item;

const webchatRequestConverter = (data: ApiParams) => {
	const copy = cloneDeep(data);
	if (data.metadata.readTimeout) {
		copy.metadata.readTimeout = convertWebchatSeconds(
			data.metadata.readTimeout,
		);
	}
	if (data.metadata.writeTimeout) {
		copy.metadata.writeTimeout = convertWebchatSeconds(
			data.metadata.writeTimeout,
		);
	}
	if (data.metadata.handshakeTimeout) {
		copy.metadata.handshakeTimeout = convertWebchatSeconds(
			data.metadata.handshakeTimeout,
		);
	}
	if (data.metadata.allowOrigin) {
		copy.metadata.allowOrigin = data.metadata.allowOrigin.join();
	}

	copy.metadata.view = JSON.stringify(data.metadata.view);
	copy.metadata.chat = JSON.stringify(data.metadata.chat);
	copy.metadata.appointment = JSON.stringify(data.metadata.appointment);
	copy.metadata.alternativeChannels = JSON.stringify(
		data.metadata.alternativeChannels,
	);
	copy.metadata.call = JSON.stringify(data.metadata.call);

	if (copy.metadata.captcha.enabled) {
		copy.metadata.captcha = JSON.stringify(data.metadata.captcha);
	} else {
		copy.metadata.captcha = undefined;
	}
	copy.metadata._btnCodeDirty = data.metadata._btnCodeDirty.toString();
	return copy;
};

const messengerRequestConverter = (data: ApiParams) => {
	const copy = cloneDeep(data);
	copy.metadata.instagramComments = data.metadata.instagramComments.toString();
	copy.metadata.instagramMentions = data.metadata.instagramMentions.toString();
	// [Claude] an empty version is not sent, so the backend falls back to its default one
	if (!copy.metadata.version) {
		delete copy.metadata.version;
	}
	return copy;
};

const viberRequestConverter = (item: ApiParams) => {
	const copy = cloneDeep(item);
	copy.metadata['btn.back.color'] = item.metadata.btnBackColor;
	copy.metadata.btnBackColor = undefined;
	copy.metadata['btn.font.color'] = item.metadata.btnFontColor;
	copy.metadata.btnFontColor = undefined;
	return copy;
};

const webChatResponseConverter = (data: ApiParams) => {
	const copy = cloneDeep(data);
	copy.metadata.allowOrigin = data.metadata.allowOrigin
		? data.metadata.allowOrigin.split(',')
		: [];
	if (data.metadata.readTimeout) {
		copy.metadata.readTimeout = parseTimeoutSeconds(data.metadata.readTimeout);
	}
	if (data.metadata.writeTimeout) {
		copy.metadata.writeTimeout = parseTimeoutSeconds(
			data.metadata.writeTimeout,
		);
	}
	if (data.metadata.handshakeTimeout) {
		copy.metadata.handshakeTimeout = parseTimeoutSeconds(
			data.metadata.handshakeTimeout,
		);
	}
	if (data.metadata.view) {
		copy.metadata.view = JSON.parse(data.metadata.view);
	}
	if (data.metadata.chat) {
		copy.metadata.chat = JSON.parse(data.metadata.chat);
	}
	if (data.metadata.appointment) {
		copy.metadata.appointment = JSON.parse(data.metadata.appointment);
	}
	if (data.metadata.alternativeChannels) {
		copy.metadata.alternativeChannels = JSON.parse(
			data.metadata.alternativeChannels,
		);
	}
	if (data.metadata.call) {
		copy.metadata.call = JSON.parse(data.metadata.call);
	}
	if (data.metadata.captcha) {
		copy.metadata.captcha = JSON.parse(data.metadata.captcha);
	}
	copy.metadata._btnCodeDirty = data.metadata._btnCodeDirty === 'true';

	return copy;
};

const messengerResponseConverter = (item: ApiParams) => {
	const copy = cloneDeep(item);
	copy.metadata.instagramComments = item.metadata.instagramComments === 'true';
	copy.metadata.instagramMentions = item.metadata.instagramMentions === 'true';
	return copy;
};

const viberResponseConverter = (item: ApiParams) => {
	const copy = cloneDeep(item);
	if (item.metadata['btn.back.color'])
		copy.metadata.btnBackColor = item.metadata['btn.back.color'];
	if (item.metadata['btn.font.color'])
		copy.metadata.btnFontColor = item.metadata['btn.font.color'];
	return copy;
};

const preRequestHandler = (item: ApiParams) => {
	switch (item.provider) {
		case ChatGatewayProvider.WEBCHAT:
			return webchatRequestConverter(item);
		case ChatGatewayProvider.MESSENGER:
			return messengerRequestConverter(item);
		case ChatGatewayProvider.VIBER:
			return viberRequestConverter(item);
		default:
			return item;
	}
};

const providerResponseConverter = (item: ApiParams) => {
	switch (item.provider) {
		case ChatGatewayProvider.WEBCHAT:
			return webChatResponseConverter(item);
		case ChatGatewayProvider.MESSENGER:
			return messengerResponseConverter(item);
		case ChatGatewayProvider.VIBER:
			return viberResponseConverter(item);
		default:
			return item;
	}
};

const isEmptyLookup = (value: unknown) =>
	!!value && typeof value === 'object' && !Object.keys(value).length;

/** [Claude] a stored `{}` lookup reads as unset, the way the defaults seed it */
const clearEmptyLookups = (item: ApiParams) => {
	if (isEmptyLookup(item.flow)) item.flow = undefined;
	const { appointment, call } = item.metadata;
	if (appointment) {
		if (isEmptyLookup(appointment.queue)) appointment.queue = undefined;
		if (isEmptyLookup(appointment.communicationType)) {
			appointment.communicationType = undefined;
		}
	}
	if (call && isEmptyLookup(call.flow)) call.flow = undefined;
	return item;
};

/**
 * [Claude] The item as the card edits it: provider-specific fields parsed,
 * then laid over the provider's defaults so every form field has a key.
 * Used for the add/update responses too, as the card takes those as its new state.
 */
const toChatGatewayItem = (data: ApiParams) => {
	const item = applyTransform(data, [
		snakeToCamel(),
	]);
	const converted = providerResponseConverter({
		...item,
		metadata: item.metadata ?? {},
	});
	return clearEmptyLookups(
		deepmerge(getChatGatewayDefaults(converted.provider), converted, {
			arrayMerge: (_target, source) => source,
		}),
	);
};

const getChatGatewayList = async (params: ApiParams) => {
	const fieldsToSend = [
		'page',
		'size',
		'q',
		'sort',
		'fields',
		'id',
		'provider',
	];

	const defaultObject = {
		// default object prototype, to merge response with it to get all fields
		enabled: false,
		name: '',
		uri: '',
		flow: {},
		provider: '',
		metadata: {},
		updates: {
			title: '',
			close: '',
			join: '',
			left: '',
			filePolicyFail: '',
		},
	};

	const url = applyTransform(params, [
		merge(getDefaultGetParams()),
		starToSearch('search'),
		(params) => ({
			...params,
			q: params.search,
		}),
		sanitize(fieldsToSend),
		camelToSnake(),
		generateUrl(baseUrl),
	]);
	try {
		const response = await instance.get(url);
		const { items, next } = applyTransform(response.data, [
			snakeToCamel(),
			merge(getDefaultGetListResponse()),
		]);
		return {
			items: applyTransform(items, [
				mergeEach(defaultObject),
			]),
			next,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getChatGateway = async ({ itemId: id }: GetItemParams) => {
	const url = `${baseUrl}/${encodePathParam(id)}`;

	try {
		const response = await instance.get(url);
		return toChatGatewayItem(response.data);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const addChatGateway = async ({ itemInstance }: AddItemParams) => {
	const item = applyTransform(itemInstance, [
		preRequestHandler,
		sanitize(fieldsToSend),
		camelToSnake(),
	]);
	try {
		const response = await instance.post(baseUrl, item);
		return toChatGatewayItem(response.data);
	} catch (err) {
		throw applyTransform(err, [
			translateError,
			notify,
		]);
	}
};

const updateChatGateway = async ({
	itemInstance,
	itemId: id,
}: UpdateItemParams) => {
	const item = applyTransform(itemInstance, [
		preRequestHandler,
		sanitize(fieldsToSend),
		camelToSnake(),
	]);

	const url = `${baseUrl}/${encodePathParam(id)}`;
	try {
		const response = await instance.put(url, item);
		return toChatGatewayItem(response.data);
	} catch (err) {
		throw applyTransform(err, [
			translateError,
			notify,
		]);
	}
};

const patchChatGateway = async ({ changes, id }: PatchItemParams) => {
	const body = applyTransform(changes, [
		sanitize(fieldsToSend),
		camelToSnake(),
	]);
	const url = `${baseUrl}/${encodePathParam(id)}`;
	try {
		const response = await instance.patch(url, body);
		return applyTransform(response.data, [
			snakeToCamel(),
		]);
	} catch (err) {
		throw applyTransform(err, [
			translateError,
			notify,
		]);
	}
};

const deleteChatGateway = async ({ id }: DeleteItemParams) => {
	const url = `${baseUrl}/${encodePathParam(id)}`;
	try {
		const response = await instance.delete(url);
		return applyTransform(response.data, []);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getLookup = (params: Parameters<typeof getChatGatewayList>[0]) =>
	getChatGatewayList({
		...params,
		fields: params.fields || [
			'id',
			'name',
		],
	});

/**
 * Chat Gateways API for managing chat gateway configurations
 */
export const ChatGatewaysAPI = {
	getList: getChatGatewayList,
	get: getChatGateway,
	add: addChatGateway,
	patch: patchChatGateway,
	update: updateChatGateway,
	delete: deleteChatGateway,
	getLookup,
};

export { getChatGatewayDefaults } from './defaults/chatGatewayProviderDefaults';
