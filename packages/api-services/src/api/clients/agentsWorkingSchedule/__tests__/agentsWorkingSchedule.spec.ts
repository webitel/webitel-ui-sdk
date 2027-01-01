import { describe, expect, it, vi } from 'vitest';

const service = {
	agentWorkingScheduleServiceSearchAgentsWorkingSchedule: vi.fn(() =>
		Promise.resolve({
			data: {
				items: [
					{
						agent: {
							id: '7',
							name: 'Olena',
						},
						schedule: [],
					},
				],
				next: false,
				total: '1',
			},
		}),
	),
};

vi.mock('../../../../gen-wire', async (importOriginal) => ({
	...(await importOriginal<Record<string, unknown>>()),
	getAgentWorkingScheduleService: () => service,
}));

const { AgentsWorkingScheduleAPI } = await import('../agentsWorkingSchedule');

describe('AgentsWorkingScheduleAPI', () => {
	it('getList asks for a page of the schedule agents over the shown period', async () => {
		const { items, next, aggs } = await AgentsWorkingScheduleAPI.getList({
			parentId: '1',
			date: {
				from: '1791244800000',
				to: '1791763200000',
			},
			page: 2,
			size: 20,
		});

		expect(
			service.agentWorkingScheduleServiceSearchAgentsWorkingSchedule,
		).toHaveBeenCalledWith('1', {
			'date.from': '1791244800000',
			'date.to': '1791763200000',
			page: 2,
			size: 20,
		});
		expect(items[0].agent.name).toBe('Olena');
		expect(next).toBe(false);
		expect(aggs.total).toBe('1');
	});
});
