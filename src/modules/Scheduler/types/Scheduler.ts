import type {
	WfmAgentWorkingSchedule,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen/models';

export interface SchedulerScheduleProps {
	/** [Claude] None — the agents have no schedule (the Agents page): no navigation bounds, the day view is 24 hours. */
	schedule?: WfmWorkingSchedule;
}

export interface SchedulerViewProps extends SchedulerScheduleProps {
	agents: WfmAgentWorkingSchedule[];
}

export interface SchedulerHeaderProps {
	/** [Claude] The column's day, `YYYY-MM-DD`. */
	date: string;
	/** [Claude] How many columns (days, or hours in the day view) the month label spans from this one; 0 — the label is in an earlier column. */
	monthDays: number;
}
