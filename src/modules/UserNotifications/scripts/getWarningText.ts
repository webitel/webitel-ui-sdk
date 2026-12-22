import i18n from '../../../locale/i18n';
import type { NotificationsType } from '../types/UserNotifications';

export const getWarningText = ({ localeKey, params }: NotificationsType) => {
	const locale = localStorage.getItem('lang') || i18n.global.locale.value;
	return (
		i18n.global.t as (
			key: string,
			named: Record<string, unknown>,
			options: {
				locale: string;
				plural?: number;
			},
		) => string
	)(
		`systemNotifications.warnings.${localeKey}`,
		{
			...params,
		},
		{
			locale,
			// [Claude] picks "day | days" form in messages that declare plural forms
			plural: params?.amount ? Number(params.amount) : undefined,
		},
	);
};
