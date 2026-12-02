export const AuditorSections = {
	Scorecards: 'scorecards',
	Interactions: 'interactions',
	Plans: 'plans',
} as const;

export type AuditorSections =
	(typeof AuditorSections)[keyof typeof AuditorSections];
