/** [Claude] Views of the Scheduler, as in Figma "🧩 Scheduler": Resource timeline - Day / Week / Month. */
export const SchedulerView = {
	Day: 'day',
	Week: 'week',
	Month: 'month',
} as const;

export type SchedulerView = (typeof SchedulerView)[keyof typeof SchedulerView];
