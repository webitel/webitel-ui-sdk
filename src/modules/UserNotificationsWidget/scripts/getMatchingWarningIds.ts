import { ApiUserWarningId } from '@webitel/api-services/gen/models';
import i18n from '../../../locale/i18n';

export const getMatchingWarningIds = (search: string) => {
	const messages = i18n.global.messages.value;
	const locale = localStorage.getItem('lang') as keyof typeof messages;
	const { warnings } = (messages[locale] ?? messages[i18n.global.locale.value])
		.systemNotifications;

	const warningIdToTextsMap = {
		[ApiUserWarningId.PasswordExpiresSoon]: [
			warnings.passwordExpiringSoonTitle,
			warnings.passwordExpirationMessageDays,
			warnings.passwordExpirationMessageHours,
		],
		[ApiUserWarningId.LicenseExpiresSoon]: [
			warnings.licenseExpiringSoonTitle,
			warnings.licenseExpirationSoonMessage,
		],
		[ApiUserWarningId.TokenExpiresSoon]: [
			warnings.tokenExpiringSoonTitle,
			warnings.tokenExpirationSoonMessage,
			warnings.tokenExpirationLessThanDayMessage,
		],
	};

	return Object.entries(warningIdToTextsMap)
		.filter(([, texts]) =>
			texts.some((text) =>
				text.replace(/{.*?}/g, '').toLowerCase().includes(search.toLowerCase()),
			),
		)
		.map(([warningId]) => warningId);
};
