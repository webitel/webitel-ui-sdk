import type { SchedulerForecastState } from '../../../enums/SchedulerForecastState/SchedulerForecastState';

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
 * start_time_at / end_time_at of a working schedule, inside one day: a `to` not after `from` ends at midnight.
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

/** [Claude] One bar of the Forecast row as the page counts it; the Scheduler gives it its height. */
export interface SchedulerForecastBar {
	value: number;
	state: SchedulerForecastState;
	/** [Claude] What the hover of the bar shows. */
	tooltip: {
		forecast: number;
		planned: number;
	};
}

/** [Claude] One column of the Forecast row (Figma "Forecast Bar Cell"); Day has the forecast of its hour above the bars. */
export interface SchedulerForecastCell {
	hourForecast?: number;
	bars: SchedulerForecastBar[];
}

/** [Claude] The Forecast row: cells by `YYYY-MM-DD` for Week and Month, by the hour (0–23) for Day. */
export type SchedulerForecast = Record<string, SchedulerForecastCell>;

/** [Claude] The first and the last day of what a view shows, both included. */
export interface SchedulerPeriod {
	from: SchedulerDate;
	to: SchedulerDate;
}
