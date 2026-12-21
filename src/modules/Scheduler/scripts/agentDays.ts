import {
	WfmAbsenceType,
	type WfmAgentSchedule,
	type WfmAgentWorkingSchedule,
} from '@webitel/api-services/gen/models';
import type { SchedulerAbsenceDay } from '../types/Scheduler';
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

/** [Claude] The day has an absence: `UNSPECIFIED` is none. `wt-scheduler-cell`: what to draw; `wt-scheduler`: what to open. */
export const hasAbsence = (
	day?: WfmAgentSchedule,
): day is SchedulerAbsenceDay =>
	!!day?.absence && day.absence !== WfmAbsenceType.AbsenceTypeUnspecified;
