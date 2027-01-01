import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ChatGatewayChannelSetup } from '../../../../enums';

const instance = vi.hoisted(() => ({
	get: vi.fn(),
	post: vi.fn(),
}));

vi.mock('../../../defaults', async (importOriginal) => ({
	...(await importOriginal<typeof import('../../../defaults')>()),
	getDefaultInstance: () => instance,
}));

const { ChatGatewayChannelsAPI } = await import('../chatGatewayChannels');

const params = {
	uri: '/bot',
	appUrls: {
		chatUrl: 'https://example.com/chat',
	},
};

describe('ChatGatewayChannelsAPI', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('requests the chat service at the app chat url', async () => {
		instance.get.mockResolvedValue({
			data: [
				{
					id: '1',
					subscribed_fields: [
						'messages',
					],
				},
			],
		});

		const pages = await ChatGatewayChannelsAPI.getFacebookPages(params);

		expect(instance.get).toHaveBeenCalledWith(
			'https://example.com/chat/bot?pages=',
			{
				allowAbsoluteUrls: true,
			},
		);
		expect(pages).toEqual([
			{
				id: '1',
				subscribedFields: [
					'messages',
				],
				accounts: [],
			},
		]);
	});

	it('builds subscription and removal requests', async () => {
		instance.get.mockResolvedValue({});

		await ChatGatewayChannelsAPI.updateWhatsappSubscription({
			...params,
			id: '7',
			value: false,
		});
		await ChatGatewayChannelsAPI.deleteWhatsappAccount({
			...params,
			id: '7',
		});

		expect(instance.get.mock.calls.map(([url]) => url)).toEqual([
			'https://example.com/chat/bot?whatsapp=unsubscribe&id=7',
			'https://example.com/chat/bot?whatsapp=remove&id=7&ack=true',
		]);
	});

	it('builds the setup page url', () => {
		expect(
			ChatGatewayChannelsAPI.getSetupUrl({
				...params,
				setup: ChatGatewayChannelSetup.TelegramApp,
			}),
		).toBe('https://example.com/chat/bot?auth');
	});

	it.each([
		'/%2e%2e/x',
		'/../x',
		'/a#b',
		'/a?b',
		'@example.net/x',
		'',
	])('does not build a request for uri %j', async (uri) => {
		for (const chatUrl of [
			'https://example.com/chat',
			'https://example.com',
			'/chat',
		]) {
			const channel = {
				uri,
				appUrls: {
					chatUrl,
				},
			};

			await expect(
				ChatGatewayChannelsAPI.getTelegramAppAuth(channel),
			).rejects.toThrow('uri is not valid');
			await expect(
				ChatGatewayChannelsAPI.logoutTelegramApp(channel),
			).rejects.toThrow('uri is not valid');
			expect(() =>
				ChatGatewayChannelsAPI.getSetupUrl({
					...channel,
					setup: ChatGatewayChannelSetup.TelegramApp,
				}),
			).toThrow('uri is not valid');
		}
		expect(instance.get).not.toHaveBeenCalled();
		expect(instance.post).not.toHaveBeenCalled();
	});

	it('encodes the account id', async () => {
		await ChatGatewayChannelsAPI.deleteWhatsappAccount({
			...params,
			id: '7&whatsapp=x',
		});

		expect(instance.get.mock.calls[0][0]).toBe(
			'https://example.com/chat/bot?whatsapp=remove&id=7%26whatsapp%3Dx&ack=true',
		);
	});
});
