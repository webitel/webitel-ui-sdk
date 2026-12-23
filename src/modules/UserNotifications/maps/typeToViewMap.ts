import { EngineUserNotificationType } from '@webitel/api-services/gen/models';
import { MessageColor } from '../../../enums';

interface NotificationView {
	icon: string;
	color: MessageColor;
}

export const TypeToViewMap: Record<
	EngineUserNotificationType,
	NotificationView
> = {
	[EngineUserNotificationType.Unspecified]: {
		icon: 'rounded-info',
		color: MessageColor.INFO,
	},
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
