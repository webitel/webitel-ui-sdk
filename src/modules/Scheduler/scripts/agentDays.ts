import type { WfmAgentWorkingSchedule } from '@webitel/api-services/gen/models';
import { fromUtcDayTimestamp } from './period';

/**
 * [Claude] The agents with their days by `YYYY-MM-DD` (`resource.days['2026-10-06']` in the slots).
 * `wt-scheduler-{day,week,month}-view`.
 */
export const getAgentDays = (agents: WfmAgentWorkingSchedule[]) =>
	agents
		.filter(({ agent }) => agent)
		.map(({ agent, schedule = [] }) => ({
			...agent,
			days: Object.fromEntries(
				schedule.map((day) => [
					fromUtcDayTimestamp(day.date),
					day,
				]),
			),
		}));
