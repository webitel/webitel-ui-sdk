import {
	WfmAbsenceType,
	type WfmAgentSchedule,
	type WfmAgentWorkingSchedule,
} from '@webitel/api-services/gen/models';
import { utcDayTimestampToIsoDay } from '@webitel/api-services/utils';
import { toRaw } from 'vue';

import type { SchedulerAbsenceDay, SchedulerAgent } from '../types/Scheduler';

/**
 * [Claude] Cache by item: on the next page loaded agents keep their objects, so only new rows render.
 * Items are never changed in place (a reload brings new ones), so the cache stays right.
 */
const agentsByItem = new WeakMap<WfmAgentWorkingSchedule, SchedulerAgent>();

const toAgentWithDays = ({
	agent,
	schedule = [],
}: WfmAgentWorkingSchedule): SchedulerAgent => ({
	...agent,
	days: Object.fromEntries(
		schedule.map((day) => [
			utcDayTimestampToIsoDay(day.date),
			day,
		]),
	),
});

/** [Claude] Days by `YYYY-MM-DD`: `resource.days['2026-10-06']` in the slots. */
export const toAgentsWithDays = (
	agents: WfmAgentWorkingSchedule[],
): SchedulerAgent[] =>
	agents
		.filter(({ agent }) => agent)
		.map((item) => {
			// [Claude] The same item may come as a reactive proxy or raw.
			const key = toRaw(item);
			let agent = agentsByItem.get(key);
			if (!agent) {
				agent = toAgentWithDays(item);
				agentsByItem.set(key, agent);
			}
			return agent;
		});

/** [Claude] `UNSPECIFIED` means no absence. */
export const hasAbsence = (
	day?: WfmAgentSchedule,
): day is SchedulerAbsenceDay =>
	!!day?.absence && day.absence !== WfmAbsenceType.AbsenceTypeUnspecified;
