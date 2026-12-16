import type {
	WfmAgentWorkingSchedule,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen/models';

import type { SchedulerView } from '../enums/SchedulerView';

export interface SchedulerScheduleProps {
	schedule: WfmWorkingSchedule;
}

export interface SchedulerViewProps extends SchedulerScheduleProps {
	agents: WfmAgentWorkingSchedule[];
}

/** [Claude] `view` and `date` are models of `wt-scheduler`, not props. */
export interface SchedulerProps extends SchedulerViewProps {
	/** [Claude] The views the switcher offers, in order; all of them by default. */
	views?: SchedulerView[];
}

export interface SchedulerHeaderProps {
	/** [Claude] The column's day, `YYYY-MM-DD`. */
	date: string;
	/** [Claude] How many columns (days, or hours in the day view) the month label spans from this one; 0 — the label is in an earlier column. */
	monthDays: number;
}
