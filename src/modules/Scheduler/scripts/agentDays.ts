import type { WfmAgentWorkingSchedule } from '@webitel/api-services/gen/models';
import { formatUtcDay } from './period';

/**
 * [Claude] The agents with their days by `YYYY-MM-DD` (`resource.days['2026-10-06']` in the slots).
 * `wt-scheduler-{day,week,month}-view`.
 */
export const getAgentDays = (agents: WfmAgentWorkingSchedule[]) =>
	agents.map(({ agent, schedule = [] }) => ({
		...agent,
		days: Object.fromEntries(
			schedule.map((day) => [
				formatUtcDay(day.date),
				day,
			]),
		),
	}));
