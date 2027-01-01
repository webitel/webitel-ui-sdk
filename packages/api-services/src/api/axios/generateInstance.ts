import axios, { type CreateAxiosDefaults } from 'axios';

import { updateTokenInterceptor } from '../interceptors/request/updateToken.interceptor';
import { validatePathInterceptor } from '../interceptors/request/validatePath.interceptor';

export interface GenerateInstanceOptions extends CreateAxiosDefaults {
	interceptors?: {
		request?: Parameters<
			ReturnType<typeof axios.create>['interceptors']['request']['use']
		>[];
		response?: Parameters<
			ReturnType<typeof axios.create>['interceptors']['response']['use']
		>[];
	};
}

/**
 * Generates an Axios instance with custom configuration
 * @param options - Configuration options
 * @param options.interceptors - Request and response interceptors
 * @param options.baseURL - Base URL for the instance
 * @param options.rest - Additional Axios configuration options
 * @returns Configured Axios instance
 */
export const generateInstance = ({
	interceptors,
	baseURL,
	...rest
}: GenerateInstanceOptions = {}) => {
	const instance = axios.create({
		baseURL,
		allowAbsoluteUrls: false,
		...rest,
	});

	instance.interceptors.request.use(...validatePathInterceptor);
	if (!rest.headers) {
		instance.interceptors.request.use(...updateTokenInterceptor);
	}

	if (interceptors) {
		const { request, response } = interceptors;
		if (request) {
			for (const interceptor of request) {
				instance.interceptors.request.use(...interceptor);
			}
		}
		if (response) {
			for (const interceptor of response) {
				instance.interceptors.response.use(...interceptor);
			}
		}
	}

	return instance;
};
