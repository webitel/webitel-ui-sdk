import { getShallowFieldsToSendFromZodSchema } from '@webitel/api-services/gen/utils';
import type {
	CountUserNotificationParams,
	EngineMarkReadUserNotificationRequest,
} from '../../../gen-wire';
import {
	getUserNotificationService,
	SearchUserNotificationQueryParams,
} from '../../../gen-wire';
import { getDefaultGetListResponse, getDefaultGetParams } from '../../defaults';
import {
	applyTransform,
	camelToSnake,
	merge,
	notify,
	sanitizeToWire,
	snakeToCamel,
	starToSearch,
} from '../../transformers';
import type { ApiParams } from '../_shared/types';

const getUserNotificationsList = async (params: ApiParams) => {
	const requestParams = applyTransform(params, [
		merge(getDefaultGetParams()),
		sanitizeToWire([
			...getShallowFieldsToSendFromZodSchema(SearchUserNotificationQueryParams),
			'warning_id',
		]),
		starToSearch('q'),
		camelToSnake(),
	]);

	try {
		const response =
			await getUserNotificationService().searchUserNotification(requestParams);
		const { items, next } = applyTransform(response.data, [
			snakeToCamel(),
			merge(getDefaultGetListResponse()),
		]);
		return {
			items,
			next,
		};
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const getUserNotificationsCount = async ({
	read,
}: Pick<CountUserNotificationParams, 'read'> = {}) => {
	try {
		const response = await getUserNotificationService().countUserNotification({
			read,
		});
		return Number(response.data.count ?? 0);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const markUserNotificationsRead = async (
	params: EngineMarkReadUserNotificationRequest,
) => {
	try {
		const response =
			await getUserNotificationService().markReadUserNotification(params);
		return Number(response.data.count ?? 0);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export const UserNotificationsAPI = {
	getList: getUserNotificationsList,
	getCount: getUserNotificationsCount,
	markRead: markUserNotificationsRead,
};
