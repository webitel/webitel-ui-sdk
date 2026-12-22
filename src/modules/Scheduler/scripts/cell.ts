import type {
	SchedulerCellClick,
	SchedulerCellSelection,
	SchedulerCellTimestamp,
} from '../types/Scheduler';

/**
 * [Claude] The clicked cell for the popover: the agent, the day and what the cell shows of it. Week, Month: the day;
 * Day passes the day of the hour (`getDayHourCells`). `wt-scheduler-{day,week,month}-view`.
 */
export const getCellSelection = (
	{ scope: { resource, timestamp } }: SchedulerCellClick,
	day = resource.days[timestamp.date],
): SchedulerCellSelection => ({
	agent: {
		id: resource.id,
		name: resource.name,
	},
	date: timestamp.date,
	hour: timestamp.hour,
	day,
});

/** [Claude] The slot's cell (its agent, day and hour) is the one whose popover is open. */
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
