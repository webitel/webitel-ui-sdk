import {
	type ApiUserWarning,
	ApiUserWarningId,
} from '@webitel/api-services/gen/models';
import type { NotificationsType } from '../types/UserNotifications';

const HOURS_IN_DAY = 24;

export const USER_NOTIFICATION_CONFIGS_MAP = new Map<
	ApiUserWarningId,
	(warning: ApiUserWarning) => NotificationsType
>([
	[
		ApiUserWarningId.PasswordExpiresSoon,
		({ warningData: data }) => ({
			type: 'info',
			titleKey: 'passwordExpiringSoonTitle',
			localeKey: data?.passwordExpiry?.daysRemaining
				? 'passwordExpirationMessageDays'
				: 'passwordExpirationMessageHours',
			params: {
				amount: data?.passwordExpiry?.daysRemaining || HOURS_IN_DAY,
			},
		}),
	],
	[
		ApiUserWarningId.LicenseExpiresSoon,
		({ warningData: data }) => ({
			type: 'info',
			titleKey: 'licenseExpiringSoonTitle',
			localeKey: 'licenseExpirationSoonMessage',
			params: {
				amount: data?.licenseExpiry?.daysRemaining,
				name: data?.licenseExpiry?.licenseName,
			},
		}),
	],
	[
		ApiUserWarningId.LicenseExpired,
		({ warningData: data }) => ({
			type: 'info',
			localeKey: 'licenseExpirationMessage',
			params: {
				name: data?.licenseExpiry?.licenseName,
			},
		}),
	],
	[
		ApiUserWarningId.TokenExpiresSoon,
		({ warningData: data }) => ({
			type: 'info',
			titleKey: 'tokenExpiringSoonTitle',
			localeKey: data?.tokenExpiry?.daysRemaining
				? 'tokenExpirationSoonMessage'
				: 'tokenExpirationLessThanDayMessage',
			params: {
				amount: data?.tokenExpiry?.daysRemaining,
				name: data?.tokenExpiry?.usage,
			},
		}),
	],
	[
		ApiUserWarningId.TokenExpired,
		({ warningData: data }) => ({
			type: 'info',
			localeKey: 'tokenExpirationMessage',
			params: {
				name: data?.tokenExpiry?.usage,
			},
		}),
	],
]);
