import {
	WfmAbsenceType,
	type WfmAgentWorkingSchedule,
} from '@webitel/api-services/gen/models';
import { describe, expect, it } from 'vitest';
import { reactive } from 'vue';

import { hasAbsence, toAgentsWithDays } from '../agentsWithDays';

const day = String(Date.UTC(2026, 9, 6));

const getItem = (id: string): WfmAgentWorkingSchedule => ({
	agent: {
		id,
		name: `Agent ${id}`,
	},
	schedule: [
		{
			date: day,
			absence: WfmAbsenceType.AbsenceTypeVacation,
		},
	],
});

describe('toAgentsWithDays', () => {
	it('gives each agent with their days by the day', () => {
		const [agent] = toAgentsWithDays([
			getItem('1'),
		]);

		expect(agent.id).toBe('1');
		expect(agent.days['2026-10-06']?.absence).toBe(
			WfmAbsenceType.AbsenceTypeVacation,
		);
	});

	it('leaves out an item without an agent', () => {
		expect(
			toAgentsWithDays([
				{
					schedule: [],
				},
			]),
		).toEqual([]);
	});

	it('keeps the agent of an item already loaded when the next page is appended', () => {
		const first = getItem('1');
		const [before] = toAgentsWithDays([
			first,
		]);
		const [after, appended] = toAgentsWithDays([
			first,
			getItem('2'),
		]);

		expect(after).toBe(before);
		expect(appended.id).toBe('2');
	});

	it('keeps the agent whether the item comes as its reactive proxy or as itself', () => {
		const item = getItem('1');
		const [fromRaw] = toAgentsWithDays([
			item,
		]);
		const [fromProxy] = toAgentsWithDays(
			reactive([
				item,
			]),
		);

		expect(fromProxy).toBe(fromRaw);
	});
});

describe('hasAbsence', () => {
	it('takes UNSPECIFIED as no absence', () => {
		expect(
			hasAbsence({
				absence: WfmAbsenceType.AbsenceTypeUnspecified,
			}),
		).toBe(false);
		expect(
			hasAbsence({
				absence: WfmAbsenceType.AbsenceTypeSickday,
			}),
		).toBe(true);
		expect(hasAbsence()).toBe(false);
	});
});
