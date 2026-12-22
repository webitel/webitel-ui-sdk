import type { ChatGatewayChannelSetup } from '../../../enums';
import { getDefaultInstance } from '../../defaults';
import {
	applyTransform,
	mergeEach,
	notify,
	snakeToCamel,
} from '../../transformers';
import { getPageOrigin } from '../../url/requestUrl';
import type { AppUrls } from '../_shared/appUrls';

/**
 * [Claude] The channels a chat gateway connects through the chat service,
 * addressed by the gateway's uri: telegram app sign-in, meta pages and accounts.
 * The chat service lives outside the api base url, so the app gives its url;
 * the default instance still adds the auth header to each request.
 */
const instance = getDefaultInstance();

export type ChatGatewayChannelParams = {
	uri: string;
	appUrls: Pick<AppUrls, 'chatUrl'>;
};

type SubscriptionParams = ChatGatewayChannelParams & {
	id: string;
	value: boolean;
};

export type ChatGatewayAccount = {
	name?: string;
	[key: string]: unknown;
};

export type FacebookPage = {
	id: string;
	name?: string;
	accounts: ChatGatewayAccount[];
	subscribedFields?: string[];
};

export type InstagramPage = {
	id: string;
	name?: string;
	accounts: ChatGatewayAccount[];
	instagram?: {
		username?: string;
	};
};

export type WhatsappPhoneNumber = {
	verifiedName?: string;
	displayPhoneNumber?: string;
	nameStatus?: string;
	status?: string;
};

export type WhatsappAccount = {
	id: string;
	phoneNumbers: WhatsappPhoneNumber[];
	subscribedFields?: string[];
};

export type TelegramAppAuthState = {
	authorized?: boolean;
	account?: {
		FirstName?: string;
		LastName?: string;
	};
};

const CHANNEL_URI = /^\/[A-Za-z0-9_-]+$/;

const requestConfig = {
	allowAbsoluteUrls: true,
};

const channelUrl = (
	{ uri, appUrls }: ChatGatewayChannelParams,
	query: string | Record<string, string> = '',
) => {
	if (!CHANNEL_URI.test(uri)) {
		throw new Error('Chat gateway uri is not valid');
	}

	const base = new URL(appUrls.chatUrl, getPageOrigin());
	const url = new URL(base);
	url.pathname = `${base.pathname.replace(/\/$/, '')}${uri}`;
	url.search =
		typeof query === 'string' ? query : new URLSearchParams(query).toString();
	return url.toString();
};

const getChannelList = async <Item>(
	params: ChatGatewayChannelParams,
	query: string,
	defaultItem: object,
): Promise<Item[]> => {
	try {
		const response = await instance.get(
			channelUrl(params, query),
			requestConfig,
		);
		return applyTransform(response.data, [
			snakeToCamel(),
			mergeEach(defaultItem),
		]);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getSetupUrl = (
	params: ChatGatewayChannelParams & {
		setup: ChatGatewayChannelSetup;
	},
) => channelUrl(params, params.setup);

const getTelegramAppAuth = async (
	params: ChatGatewayChannelParams,
): Promise<TelegramAppAuthState> => {
	const response = await instance.get(channelUrl(params), requestConfig);
	return response.data;
};

const logoutTelegramApp = async (params: ChatGatewayChannelParams) =>
	instance.post(channelUrl(params, 'logout='), {}, requestConfig);

const getFacebookPages = (params: ChatGatewayChannelParams) =>
	getChannelList<FacebookPage>(params, 'pages=', {
		accounts: [],
	});

const updateFacebookPageSubscription = async ({
	id,
	value,
	...params
}: SubscriptionParams) =>
	instance.get(
		channelUrl(params, {
			pages: value ? 'subscribe' : 'unsubscribe',
			id,
		}),
		requestConfig,
	);

const getInstagramPages = (params: ChatGatewayChannelParams) =>
	getChannelList<InstagramPage>(params, 'instagram=', {
		accounts: [],
		instagram: {},
	});

const getWhatsappAccounts = (params: ChatGatewayChannelParams) =>
	getChannelList<WhatsappAccount>(params, 'whatsapp=', {
		phoneNumbers: [],
	});

const updateWhatsappSubscription = async ({
	id,
	value,
	...params
}: SubscriptionParams) =>
	instance.get(
		channelUrl(params, {
			whatsapp: value ? 'subscribe' : 'unsubscribe',
			id,
		}),
		requestConfig,
	);

const deleteWhatsappAccount = async ({
	id,
	...params
}: ChatGatewayChannelParams & {
	id: string;
}) =>
	instance.get(
		channelUrl(params, {
			whatsapp: 'remove',
			id,
			ack: 'true',
		}),
		requestConfig,
	);

export const ChatGatewayChannelsAPI = {
	getSetupUrl,
	getTelegramAppAuth,
	logoutTelegramApp,
	getFacebookPages,
	updateFacebookPageSubscription,
	getInstagramPages,
	getWhatsappAccounts,
	updateWhatsappSubscription,
	deleteWhatsappAccount,
};
