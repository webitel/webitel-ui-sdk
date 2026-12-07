export const AuditorSections = {
	Scorecards: 'scorecards',
	Interactions: 'interactions',
	Evaluations: 'evaluations',
} as const;

export type AuditorSections =
	(typeof AuditorSections)[keyof typeof AuditorSections];
