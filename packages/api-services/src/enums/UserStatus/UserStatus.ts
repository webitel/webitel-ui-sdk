/**
 * [Claude] user status (Active/Deactivated); the backend keeps it in `deleted_at`
 */
export const UserStatus = {
	Active: 'active',
	Deactivated: 'deactivated',
} as const;

export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];
