import type { InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { generateInstance } from '../../axios/generateInstance';
import { getDefaultInstance } from '../../defaults';

const BASE_URL = 'https://api.example.com/api';

const respond = (status: number) =>
	vi.fn(async (config: InternalAxiosRequestConfig) => {
		const response = {
			config,
			data: {},
			headers: {},
			status,
			statusText: '',
		};
		if (status < 400) return response;
		throw Object.assign(new Error('Request failed'), {
			config,
			response,
		});
	});

const setup = ({ status = 200, ...options } = {}) => {
	const adapter = respond(status);
	const instance = getDefaultInstance(options);
	instance.defaults.baseURL = BASE_URL;
	instance.defaults.adapter = adapter;
	return {
		adapter,
		instance,
	};
};

const sentConfig = (adapter: ReturnType<typeof respond>) =>
	adapter.mock.calls[0][0];

beforeEach(() => {
	localStorage.setItem('access-token', 'token');
	vi.stubEnv('VITE_AUTH_URL', 'https://auth.example.com');
	vi.stubGlobal('location', {
		href: 'https://app.example.com/page',
		origin: 'https://app.example.com',
	});
});

afterEach(() => {
	localStorage.clear();
	vi.unstubAllEnvs();
	vi.unstubAllGlobals();
});

describe('request urls and token', () => {
	it('sends the current token to the base url', async () => {
		const { adapter, instance } = setup();
		localStorage.setItem('access-token', 'next');

		await instance.get('/users');

		expect(sentConfig(adapter).headers['X-Webitel-Access']).toBe('next');
	});

	it.each([
		'https://example.net/x',
		'//example.net/x',
	])('keeps %s under the base url', async (url) => {
		const { adapter, instance } = setup();

		await instance.get(url);

		expect(
			instance
				.getUri({
					...sentConfig(adapter),
				})
				.startsWith(`${BASE_URL}/`),
		).toBe(true);
	});

	it.each([
		'https://example.net/x',
		'//example.net/x',
	])('sends no token to %s when absolute urls are allowed', async (url) => {
		const { adapter, instance } = setup();
		instance.defaults.headers['X-Webitel-Access'] = 'token';

		await instance.get(url, {
			allowAbsoluteUrls: true,
		});

		expect(sentConfig(adapter).headers['X-Webitel-Access']).toBeUndefined();
	});

	it('sends no token to another origin without a base url', async () => {
		const adapter = respond(200);
		const instance = generateInstance({
			adapter,
		});

		await instance.get('//example.net/x');
		expect(sentConfig(adapter).headers['X-Webitel-Access']).toBeUndefined();

		await instance.get('/x');
		expect(adapter.mock.calls[1][0].headers['X-Webitel-Access']).toBe('token');
	});

	it('sends the token to the page origin', async () => {
		const { adapter, instance } = setup();

		await instance.get('https://app.example.com/chat/bot', {
			allowAbsoluteUrls: true,
		});

		expect(sentConfig(adapter).headers['X-Webitel-Access']).toBe('token');
	});

	it.each([
		'/users/1/../../roles/7',
		'/users/1%2F..%2F..%2Froles%2F7',
	])('rejects %s before the request', async (url) => {
		const { adapter, instance } = setup();

		await expect(instance.get(url)).rejects.toThrow('dot segments');
		expect(adapter).not.toHaveBeenCalled();
	});
});

describe('401 responses', () => {
	const get = (
		{ instance }: ReturnType<typeof setup>,
		...args: Parameters<ReturnType<typeof setup>['instance']['get']>
	) => instance.get(...args).catch((error: unknown) => error);

	it('drops the current token and opens the auth page', async () => {
		await get(
			setup({
				status: 401,
			}),
			'/users',
		);

		expect(localStorage.getItem('access-token')).toBeNull();
		expect(window.location.href).toBe(
			'https://auth.example.com?redirectTo=https%3A%2F%2Fapp.example.com%2Fpage',
		);
	});

	it('keeps a token that changed after the request was sent', async () => {
		const context = setup({
			status: 401,
		});
		const adapter = respond(401);
		context.instance.defaults.adapter = (config) => {
			localStorage.setItem('access-token', 'next');
			return adapter(config);
		};
		await get(context, '/users');

		expect(localStorage.getItem('access-token')).toBe('next');
		expect(window.location.href).toBe('https://app.example.com/page');
	});

	it('ignores another origin', async () => {
		await get(
			setup({
				status: 401,
			}),
			'https://example.net/x',
			{
				allowAbsoluteUrls: true,
			},
		);

		expect(localStorage.getItem('access-token')).toBe('token');
		expect(window.location.href).toBe('https://app.example.com/page');
	});

	it('fails without the auth url', async () => {
		vi.stubEnv('VITE_AUTH_URL', '');

		expect(
			await get(
				setup({
					status: 401,
				}),
				'/users',
			),
		).toMatchObject({
			message: 'VITE_AUTH_URL is not set',
		});
		expect(localStorage.getItem('access-token')).toBe('token');
	});

	it('can be turned off', async () => {
		await get(
			setup({
				status: 401,
				redirectOnUnauthorized: false,
			}),
			'/users',
		);

		expect(localStorage.getItem('access-token')).toBe('token');
		expect(window.location.href).toBe('https://app.example.com/page');
	});
});
