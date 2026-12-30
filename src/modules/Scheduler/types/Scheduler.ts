import type {
	WfmAbsenceType,
	WfmAgentSchedule,
	WfmAgentWorkingSchedule,
	WfmDateRange,
	WfmForecastHour,
	WfmHoliday,
	WfmLookupEntity,
	WfmReadWorkingSchedulePlannedResponse,
	WfmScheduleCalendar,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen/models';

/**
 * [Claude] TEMP: ReadWorkingScheduleForecast as agreed with the backend — `days` for Week and Month, `hours` for Day.
 * The API still gives only `items`; after the backend ships it and `npm run gen:api`, replace this type with
 * `WfmReadWorkingScheduleForecastResponse` and delete it.
 */
export interface SchedulerForecast {
	/** [Claude] The agents a day needs: `{ date: '1791244800000', agents: 32 }`. */
	days?: {
		date?: string;
		agents?: number;
	}[];
	hours?: WfmForecastHour[];
}

export interface SchedulerScheduleProps {
	/** [Claude] None — the agents have no schedule (the Agents page): no navigation bounds, the day view is 24 hours. */
	schedule?: WfmWorkingSchedule;
}

export interface SchedulerViewProps extends SchedulerScheduleProps {
	/** [Claude] The loaded agents: pages are appended on scroll (`next`). */
	agents: WfmAgentWorkingSchedule[];
	/** [Claude] Agents that match the filters, on all pages: the search response's `total`. */
	total?: string;
	/** [Claude] There is another page of agents: scrolling to the last one emits `loadMore`. */
	next?: boolean;
	/** [Claude] The agents are loading: with none loaded yet, a loader instead of the empty grid. */
	loading?: boolean;
	/** [Claude] The schedule's calendar: a day of the week without working hours is a weekend; none — Saturday and Sunday (the Agents page). */
	calendar?: WfmScheduleCalendar;
	/** [Claude] The holidays of the shown period: colored as a weekend. */
	holidays?: WfmHoliday[];
	/** [Claude] The agents the shown period needs, per day and per hour: the Forecast row; none — no row (the Agents page), `{}` — the row with 0. */
	forecast?: SchedulerForecast;
	/** [Claude] The agents on a shift in the shown period, per day and per 15 minutes: the planned bars of the Forecast row. */
	planned?: WfmReadWorkingSchedulePlannedResponse;
	/** [Claude] The next page of agents is loading: a loader under the last agent. */
	loading?: boolean;
}

/** [Claude] `wt-scheduler-{day,week,month}-view`: what `wt-scheduler` gives them besides its own props. */
export interface SchedulerGridProps extends SchedulerViewProps {
	/** [Claude] The cell whose popover is open: it has the Active frame. */
	activeCell?: SchedulerCellSelection | null;
}

/** [Claude] `wt-scheduler-{day,week,month}-view`: a click on a cell, with the day as the cell shows it; `wt-scheduler` opens the popover. */
export interface SchedulerGridEmits {
	select: [
		event: MouseEvent,
		selection: SchedulerCellSelection,
	];
	/** [Claude] The last agent is in view and there is another page (`next`): the page appends it. */
	loadMore: [];
	/** [Claude] The header's checkbox with no agent selected: `wt-scheduler` selects all the loaded ones. */
	selectAll: [];
	/** [Claude] The shown days changed, as QCalendar `change` gives them (also on the first render): `wt-scheduler` passes them on to the page. */
	change: [
		days: {
			/** [Claude] The first shown day, `YYYY-MM-DD`. */
			start: string;
			/** [Claude] The last shown day, `YYYY-MM-DD`. */
			end: string;
		},
	];
}

export interface SchedulerHeaderProps {
	/** [Claude] The column's day, `YYYY-MM-DD`. */
	date: string;
	/** [Claude] How many columns (days, or hours in the day view) the month label spans from this one; 0 — the label is in an earlier column. */
	monthDays: number;
}

/** [Claude] The cell the popover is open for, with all it shows: its shifts (Shift popover each) or its absence (Absence popover). */
export interface SchedulerCellSelection {
	agent: WfmLookupEntity;
	/** [Claude] The cell's day, `YYYY-MM-DD`. */
	date: string;
	/** [Claude] The cell's hour: Day; 0 in Week and Month. */
	hour: number;
	/** [Claude] The day as the cell shows it: its shifts (Day — of the hour) or its absence. */
	day?: WfmAgentSchedule;
}

/** [Claude] A day with an absence (`hasAbsence`): what the Absence popover shows. */
export type SchedulerAbsenceDay = WfmAgentSchedule & {
	absence: WfmAbsenceType;
};

/** [Claude] Save in the Absence popover: the chosen type over the chosen days. */
export interface SchedulerAbsenceChange {
	absence: WfmAbsenceType;
	/** [Claude] Days as the backend takes them (00:00 UTC, epoch ms), both included. */
	date: WfmDateRange;
}

/** [Claude] A QCalendar cell's time: its day, `YYYY-MM-DD`, and its hour (Day; 0 in Week and Month). */
export interface SchedulerCellTimestamp {
	date: string;
	hour: number;
}

/** [Claude] What QCalendar gives `weekday-class` (the header) and `day-class` (the cells) of `wt-scheduler-{week,month}-view`. */
export interface SchedulerDayScope {
	scope: {
		timestamp: SchedulerCellTimestamp;
	};
}

/** [Claude] An agent with their days by `YYYY-MM-DD` (`toAgentsWithDays`): QCalendar's resource. */
export interface SchedulerAgent extends WfmLookupEntity {
	days: Record<string, WfmAgentSchedule>;
}

/**
 * [Claude] What QCalendar sends on a click on a cell (`click-day-resource` in Week and Month, `click-time` in Day):
 * the agent with their days (`toAgentsWithDays`; Day — with their hour cells too), the cell's day and, in Day, its hour.
 */
export interface SchedulerCellClick<
	Resource extends SchedulerAgent = SchedulerAgent,
> {
	scope: {
		resource: Resource;
		timestamp: SchedulerCellTimestamp;
	};
	event: MouseEvent;
}
