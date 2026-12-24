import { EngineUserNotificationType } from '@webitel/api-services/gen/models';
import { MessageColor } from '../../../enums';

export type NotificationType = Exclude<
	EngineUserNotificationType,
	'unspecified'
>;

interface NotificationView {
	icon: string;
	color: MessageColor;
}

export const TypeToViewMap: Record<NotificationType, NotificationView> = {
	[EngineUserNotificationType.Info]: {
		icon: 'rounded-info',
		color: MessageColor.INFO,
	},
	[EngineUserNotificationType.Success]: {
		icon: 'done',
		color: MessageColor.SUCCESS,
	},
	[EngineUserNotificationType.Warning]: {
		icon: 'warning',
		color: MessageColor.WARN,
	},
	[EngineUserNotificationType.Error]: {
		icon: 'error',
		color: MessageColor.ERROR,
	},
};
