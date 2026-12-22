import type {
	ApiUserWarning,
	EngineUserNotification,
} from '@webitel/api-services/gen/models';

interface UserNotification extends EngineUserNotification {
	warningId?: ApiUserWarning['id'];
	warningData?: ApiUserWarning['warningData'];
}

interface UserNotificationsConfigsParams {
	/** generated API types serialize int64 counters as strings */
	amount?: number | string;
	name?: string;
}

interface NotificationsType {
	type: 'info' | 'warning' | 'error';
	localeKey: string;
	titleKey?: string;
	params?: UserNotificationsConfigsParams;
}

export type {
	NotificationsType,
	UserNotification,
	UserNotificationsConfigsParams,
};
