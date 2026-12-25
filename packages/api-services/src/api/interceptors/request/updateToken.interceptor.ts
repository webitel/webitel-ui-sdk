import type {
	AxiosInterceptorManager,
	InternalAxiosRequestConfig,
} from 'axios';

import { isTrustedRequestOrigin } from '../../url/requestUrl';

/**
 * Axios request interceptor that updates the X-Webitel-Access header with the current access token
 */
export const updateTokenInterceptor: Parameters<
	AxiosInterceptorManager<InternalAxiosRequestConfig>['use']
> = [
	(config) => {
		if (isTrustedRequestOrigin(config)) {
			config.headers['X-Webitel-Access'] =
				localStorage.getItem('access-token') || '';
		} else {
			delete config.headers['X-Webitel-Access'];
		}
		return config;
	},
	(error) => Promise.reject(error),
];
