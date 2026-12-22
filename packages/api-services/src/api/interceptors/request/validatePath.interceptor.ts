import type {
	AxiosInterceptorManager,
	InternalAxiosRequestConfig,
} from 'axios';

import { assertRequestPath } from '../../url/requestUrl';

export const validatePathInterceptor: Parameters<
	AxiosInterceptorManager<InternalAxiosRequestConfig>['use']
> = [
	(config) => {
		assertRequestPath(config.url ?? '');
		return config;
	},
	(error) => Promise.reject(error),
];
