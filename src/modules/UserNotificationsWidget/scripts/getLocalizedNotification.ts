import i18n from '../../../locale/i18n';
import { USER_NOTIFICATION_CONFIGS_MAP } from '../../UserNotifications/maps/userNotificationConfigsMap';
import { getWarningText } from '../../UserNotifications/scripts/getWarningText';
import type { UserNotification } from '../types/UserNotification';

export const getLocalizedNotification = ({
	message,
	warningId,
	warningData,
}: UserNotification) => {
	const locale = (localStorage.getItem('lang') ||
		i18n.global.locale.value) as typeof i18n.global.locale.value;
	const warning =
		warningId &&
		USER_NOTIFICATION_CONFIGS_MAP.get(warningId)?.({
			id: warningId,
			warningData,
		});
	const titleKey = warning?.titleKey
		? `systemNotifications.warnings.${warning.titleKey}`
		: 'vocabulary.notification';

	return {
		title: i18n.global.t(
			titleKey,
			{},
			{
				locale,
			},
		),
		text: warning && warningData ? getWarningText(warning) : message,
	};
};
