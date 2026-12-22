export const BroadcastChannelName = {
	UserSettings: 'WtUserSettings',
	UserNotifications: 'WtUserNotifications',
} as const;

export type BroadcastChannelName =
	(typeof BroadcastChannelName)[keyof typeof BroadcastChannelName];
