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
 * [Claude] TEMP: until the backend ships `days` (Week, Month) and `hours` (Day). Then run `npm run gen:api`,
 * use `WfmReadWorkingScheduleForecastResponse` and delete this type.
 */
export interface SchedulerForecast {
	/** [Claude] `date` is the day in epoch ms (00:00 UTC). */
	days?: {
		date?: string;
		agents?: number;
	}[];
	hours?: WfmForecastHour[];
}

export interface SchedulerViewProps {
	/** [Claude] None on the Agents page: no navigation bounds, the day view is 24 hours. */
	schedule?: WfmWorkingSchedule;
	agents: WfmAgentWorkingSchedule[];
	total?: string;
	next?: boolean;
	/** [Claude] A weekday without working hours is a weekend; none — Saturday and Sunday. */
	calendar?: WfmScheduleCalendar;
	holidays?: WfmHoliday[];
	/** [Claude] None — no Forecast row (the Agents page); `{}` — the row with 0. */
	forecast?: SchedulerForecast;
	planned?: WfmReadWorkingSchedulePlannedResponse;
}

export interface SchedulerGridEmits {
	select: [
		event: MouseEvent,
		selection: SchedulerCellSelection,
	];
	loadMore: [];
	selectAll: [];
	/** [Claude] QCalendar `change`, also on the first render. Days are `YYYY-MM-DD`. */
	change: [
		days: {
			start: string;
			end: string;
		},
	];
}

export interface SchedulerHeaderProps {
	/** [Claude] `YYYY-MM-DD`. */
	date: string;
	/** [Claude] Columns the month label spans from this one; 0 — the label is in an earlier column. */
	monthDays: number;
}

export interface SchedulerCellSelection {
	agent: WfmLookupEntity;
	/** [Claude] `YYYY-MM-DD`. */
	date: string;
	/** [Claude] Day view only; 0 in Week and Month. */
	hour: number;
	/** [Claude] In Day — only the shifts of the hour. */
	day?: WfmAgentSchedule;
}

export type SchedulerAbsenceDay = WfmAgentSchedule & {
	absence: WfmAbsenceType;
};

export interface SchedulerAbsenceChange {
	absence: WfmAbsenceType;
	/** [Claude] Days in epoch ms (00:00 UTC), both included. */
	date: WfmDateRange;
}

/** [Claude] `date` is `YYYY-MM-DD`; `hour` is 0 in Week and Month. */
export interface SchedulerCellTimestamp {
	date: string;
	hour: number;
}

/** [Claude] What QCalendar gives `weekday-class` and `day-class`. */
export interface SchedulerDayScope {
	scope: {
		timestamp: SchedulerCellTimestamp & {
			/** [Claude] `0` is Sunday. */
			weekday: number;
		};
	};
}

/** [Claude] QCalendar's resource: days by `YYYY-MM-DD`. */
export interface SchedulerAgent extends WfmLookupEntity {
	days: Record<string, WfmAgentSchedule>;
}

/** [Claude] QCalendar `click-day-resource` (Week, Month) and `click-time` (Day). */
export interface SchedulerCellClick<
	Resource extends SchedulerAgent = SchedulerAgent,
> {
	scope: {
		resource: Resource;
		timestamp: SchedulerCellTimestamp;
	};
	event: MouseEvent;
}
