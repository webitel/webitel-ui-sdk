export const SchedulerView = {
	Day: 'day',
	Week: 'week',
	Month: 'month',
} as const;

export type SchedulerView = (typeof SchedulerView)[keyof typeof SchedulerView];
