import type { AxiosInterceptorManager, AxiosResponse } from 'axios';

import { isTrustedRequestOrigin } from '../../url/requestUrl';

const isStaleToken = (requestToken?: string) => {
	const currentToken = localStorage.getItem('access-token');
	return !!currentToken && currentToken !== requestToken;
};

/**
 * Axios response interceptor that handles 401 Unauthorized responses
 * by removing the access token from localStorage
 */
export const handleUnauthorizedInterceptor: Parameters<
	AxiosInterceptorManager<AxiosResponse>['use']
> = [
	(response) => response,
	(error) => {
		if (
			error.response?.status === 401 &&
			isTrustedRequestOrigin(error.config ?? {}) &&
			!isStaleToken(error.config?.headers?.['X-Webitel-Access'])
		) {
			const authUrl = import.meta.env.VITE_AUTH_URL;
			if (!authUrl) {
				throw new Error('VITE_AUTH_URL is not set', {
					cause: error,
				});
			}
			const desiredUrl = encodeURIComponent(window.location.href);
			localStorage.removeItem('access-token');
			window.location.href = `${authUrl}?redirectTo=${desiredUrl}`;
		}
		return Promise.reject(error);
	},
];
