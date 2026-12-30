import type { WfmAgentSchedule } from '@webitel/api-services/gen/models';

import type {
	SchedulerCellClick,
	SchedulerCellSelection,
	SchedulerCellTimestamp,
} from '../types/Scheduler';

/** [Claude] Day view passes `day` with only the hour's shifts (`getDayHourCells`). */
export const getCellSelection = ({
	click: {
		scope: { resource, timestamp },
	},
	day = resource.days[timestamp.date],
}: {
	click: SchedulerCellClick;
	day?: WfmAgentSchedule;
}): SchedulerCellSelection => ({
	agent: {
		id: resource.id,
		name: resource.name,
	},
	date: timestamp.date,
	hour: timestamp.hour,
	day,
});

export const isActiveCell = ({
	activeCell,
	agentId,
	timestamp: { date, hour },
}: {
	activeCell?: SchedulerCellSelection | null;
	agentId?: string;
	timestamp: SchedulerCellTimestamp;
}) =>
	!!activeCell &&
	activeCell.agent.id === agentId &&
	activeCell.date === date &&
	activeCell.hour === hour;
