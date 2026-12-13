import type {
	WfmAgentWorkingSchedule,
	WfmLookupEntity,
	WfmWorkingSchedule,
} from '@webitel/api-services/gen/models';

import type { SchedulerView } from '../enums/SchedulerView';

export interface SchedulerViewProps {
	agents: WfmAgentWorkingSchedule[];
}

/** [Claude] `view` and `date` are models of `wt-scheduler`, not props. */
export interface SchedulerProps extends SchedulerViewProps {
	/** [Claude] The schedule shown: its `startDateAt – endDateAt` bound the date navigation. */
	schedule: WfmWorkingSchedule;
	/** [Claude] The views the switcher offers, in order; all of them by default. */
	views?: SchedulerView[];
}

export interface SchedulerDateNavigatorProps {
	view: SchedulerView;
	schedule: WfmWorkingSchedule;
}

/** [Claude] `selected` is a model of `wt-scheduler-agent`, not a prop. */
export interface SchedulerAgentProps {
	agent: WfmLookupEntity;
	disabled?: boolean;
}
