import { USER_NOTIFICATION_CONFIGS_MAP } from '../../UserNotifications/maps/userNotificationConfigsMap';
import { getWarningText } from '../../UserNotifications/scripts/getWarningText';
import type { UserNotification } from '../types/UserNotification';

export const getLocalizedNotification = ({
	message,
	warningId,
	warningData,
}: UserNotification) => {
	const warning =
		warningId &&
		USER_NOTIFICATION_CONFIGS_MAP.get(warningId)?.({
			id: warningId,
			warningData,
		});

	return {
		titleKey: warning?.titleKey
			? `systemNotifications.warnings.${warning.titleKey}`
			: 'vocabulary.notification',
		text: warning ? getWarningText(warning) : message,
	};
};
