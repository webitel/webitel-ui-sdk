import i18n from '../../../locale/i18n';
import type { NotificationsType } from '../types/UserNotifications';
import { getLocale } from './getLocale';

export const getWarningText = ({ localeKey, params }: NotificationsType) => {
	return i18n.global.t(
		`systemNotifications.warnings.${localeKey}`,
		{
			...params,
		},
		{
			locale: getLocale(),
			plural: params?.amount ? Number(params.amount) : undefined,
		},
	);
};
