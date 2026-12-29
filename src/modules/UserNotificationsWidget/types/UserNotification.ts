import type {
	ApiUserWarning,
	EngineUserNotification,
} from '@webitel/api-services/gen/models';

export interface UserNotification extends EngineUserNotification {
	warningId?: ApiUserWarning['id'];
	warningData?: ApiUserWarning['warningData'];
}
