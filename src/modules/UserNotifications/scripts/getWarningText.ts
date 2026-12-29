import i18n from '../../../locale/i18n';
import type { NotificationsType } from '../types/UserNotifications';

export const getWarningText = ({ localeKey, params }: NotificationsType) => {
	const locale = (localStorage.getItem('lang') ||
		i18n.global.locale.value) as typeof i18n.global.locale.value;
	return i18n.global.t(
		`systemNotifications.warnings.${localeKey}`,
		{
			...params,
		},
		{
			locale,
			plural: params?.amount ? Number(params.amount) : undefined,
		},
	);
};
