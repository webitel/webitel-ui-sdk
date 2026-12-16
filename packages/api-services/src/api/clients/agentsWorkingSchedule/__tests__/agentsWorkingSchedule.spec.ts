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
	it('getList asks for a page of the schedule agents', async () => {
		const { items, next } = await AgentsWorkingScheduleAPI.getList({
			parentId: '1',
			page: 2,
			size: 20,
		});

		expect(
			service.agentWorkingScheduleServiceSearchAgentsWorkingSchedule,
		).toHaveBeenCalledWith('1', {
			page: 2,
			size: 20,
		});
		expect(items[0].agent.name).toBe('Olena');
		expect(next).toBe(false);
	});
});
