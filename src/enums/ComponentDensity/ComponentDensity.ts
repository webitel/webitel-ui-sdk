export const ComponentDensity = {
	COMPACT: 'compact',
	DEFAULT: 'default',
	COMFORTABLE: 'comfortable',
} as const;

export type ComponentDensity =
	(typeof ComponentDensity)[keyof typeof ComponentDensity];
