import { USER_NOTIFICATION_CONFIGS_MAP } from '../maps/userNotificationConfigsMap';
import type { UserNotification } from '../types/UserNotifications';
import { getWarningText } from './getWarningText';

export const getNotificationContent = ({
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
