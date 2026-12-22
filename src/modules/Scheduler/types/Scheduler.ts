import type {
	WfmAbsenceType,
	WfmAgentSchedule,
	WfmAgentWorkingSchedule,
	WfmDateRange,
	WfmLookupEntity,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen/models';

import type { toAgentsWithDays } from '../scripts/agentsWithDays';

export interface SchedulerScheduleProps {
	/** [Claude] None — the agents have no schedule (the Agents page): no navigation bounds, the day view is 24 hours. */
	schedule?: WfmWorkingSchedule;
}

export interface SchedulerViewProps extends SchedulerScheduleProps {
	agents: WfmAgentWorkingSchedule[];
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

/** [Claude] An agent with their days by `YYYY-MM-DD` (`toAgentsWithDays`): QCalendar's resource. */
export type SchedulerAgentWithDays = ReturnType<
	typeof toAgentsWithDays
>[number];

/**
 * [Claude] What QCalendar sends on a click on a cell (`click-day-resource` in Week and Month, `click-time` in Day):
 * the agent with their days (`toAgentsWithDays`; Day — with their hour cells too), the cell's day and, in Day, its hour.
 */
export interface SchedulerCellClick<
	Resource extends SchedulerAgentWithDays = SchedulerAgentWithDays,
> {
	scope: {
		resource: Resource;
		timestamp: SchedulerCellTimestamp;
	};
	event: MouseEvent;
}
