export const BadgeSeverity = {
	SECONDARY: 'secondary',
	INFO: 'info',
	SUCCESS: 'success',
	WARN: 'warn',
	ERROR: 'error',
	ONLINE: 'online',
	DND: 'dnd',
	BUSY: 'busy',
	PAUSE: 'pause',
	ONLINE_CC: 'onlineCc',
	OFFLINE: 'offline',
} as const;

export type BadgeSeverity = (typeof BadgeSeverity)[keyof typeof BadgeSeverity];
