import type { WfmAgentWorkingSchedule } from '@webitel/api-services/gen/models';
import { utcDayTimestampToIsoDay } from '@webitel/api-services/utils';

/**
 * [Claude] The agents with their days by `YYYY-MM-DD` (`resource.days['2026-10-06']` in the slots).
 * `wt-scheduler-{day,week,month}-view`.
 */
export const toAgentsWithDays = (agents: WfmAgentWorkingSchedule[]) =>
	agents
		.filter(({ agent }) => agent)
		.map(({ agent, schedule = [] }) => ({
			...agent,
			days: Object.fromEntries(
				schedule.map((day) => [
					utcDayTimestampToIsoDay(day.date),
					day,
				]),
			),
		}));
