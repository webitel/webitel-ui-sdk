/** [Claude] Views of the Scheduler, as in Figma "🧩 Scheduler": Resource timeline - Day / Week / Month. */
export type SchedulerView = 'day' | 'week' | 'month';

/**
 * [Claude] One row of the Scheduler (an agent). The skeleton needs only id and name;
 * avatar and the days of the agent come with the agents column and the cells.
 */
export interface SchedulerResource {
	id: string;
	name: string;
}

/**
 * [Claude] The time scale of the Day view, wall-clock minutes from midnight, as
 * start_time_at / end_time_at of a working schedule. `to` before `from` crosses midnight.
 */
export interface SchedulerTimeline {
	from?: number;
	to?: number;
}

/** [Claude] Dates of the Scheduler: `YYYY-MM-DD`, the format of QCalendar timestamps. */
export type SchedulerDate = string;

/** [Claude] The first and the last day the navigation and the cells are allowed in (schedule period). */
export interface SchedulerRange {
	from?: SchedulerDate;
	to?: SchedulerDate;
}
