import { EngineUserNotificationType } from '@webitel/api-services/gen/models';

export const TypeToIconMap: Record<EngineUserNotificationType, string> = {
	[EngineUserNotificationType.Unspecified]: 'rounded-info',
	[EngineUserNotificationType.Info]: 'rounded-info',
	[EngineUserNotificationType.Success]: 'done',
	[EngineUserNotificationType.Warning]: 'warning',
	[EngineUserNotificationType.Error]: 'error',
};
