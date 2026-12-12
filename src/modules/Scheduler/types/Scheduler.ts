import type { WfmAgentWorkingSchedule } from '@webitel/api-services/gen/models';

import type { SchedulerView } from '../enums/SchedulerView';

export interface SchedulerViewProps {
	agents: WfmAgentWorkingSchedule[];
}

export interface SchedulerProps extends SchedulerViewProps {
	view?: SchedulerView;
}
