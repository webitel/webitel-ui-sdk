import { beforeEach, describe, expect, it, vi } from 'vitest';

const agentAbsenceServiceSearchAgentsAbsences = vi.fn(() =>
	Promise.resolve({
		data: {
			items: [
				{
					agent: {
						id: '7',
						name: 'Olena',
					},
					absences: [],
				},
			],
			next: true,
		},
	}),
);

const agentAbsenceServiceCreateAgentsAbsences = vi.fn(() =>
	Promise.resolve({
		data: {},
	}),
);

vi.mock('../../../../gen-wire', async (importOriginal) => ({
	...(await importOriginal<Record<string, unknown>>()),
	getAgentAbsenceService: () => ({
		agentAbsenceServiceSearchAgentsAbsences,
		agentAbsenceServiceCreateAgentsAbsences,
	}),
}));

const { AgentAbsenceServiceSearchAgentsAbsencesQueryParams } = await import(
	'../../../../gen-wire'
);
const { AgentAbsenceAPI } = await import('../agentAbsence');

/** [Claude] The period and the filters reach the endpoint under its own names. */
describe('AgentAbsenceAPI.getList', () => {
	beforeEach(() => agentAbsenceServiceSearchAgentsAbsences.mockClear());

	it('maps the date, team, supervisor, skill and search filters onto the wire params', async () => {
		await AgentAbsenceAPI.getList({
			page: 1,
			size: 10,
			date: {
				from: '1791244800000',
				to: '1791763200000',
			},
			team: [
				'1',
			],
			supervisor: [
				'2',
			],
			skill: [
				'3',
			],
			search: 'Olena',
		});

		const [params] = agentAbsenceServiceSearchAgentsAbsences.mock.calls[0];
		expect(params).toMatchObject({
			'date.from': '1791244800000',
			'date.to': '1791763200000',
			team_id: [
				'1',
			],
			supervisor_id: [
				'2',
			],
			skill_id: [
				'3',
			],
			q: 'Olena*',
			page: 1,
			size: 10,
		});
		expect(
			AgentAbsenceServiceSearchAgentsAbsencesQueryParams.strict().safeParse(
				params,
			).success,
		).toBe(true);
	});
});

/** [Claude] A lookup of agents for a select: one day's period (the search needs one), agents without their absences. */
describe('AgentAbsenceAPI.getLookup', () => {
	beforeEach(() => agentAbsenceServiceSearchAgentsAbsences.mockClear());

	it('asks for one day and the agent field, and answers the agents', async () => {
		const result = await AgentAbsenceAPI.getLookup({
			page: 1,
			size: 10,
			search: 'Ol',
		});

		const [params] = agentAbsenceServiceSearchAgentsAbsences.mock.calls[0];
		expect(params['date.from']).toBe(params['date.to']);
		expect(Number(params['date.from']) % 86400000).toBe(0);
		expect(params).toMatchObject({
			fields: [
				'agent',
			],
			q: 'Ol*',
		});
		expect(result).toMatchObject({
			items: [
				{
					id: '7',
					name: 'Olena',
				},
			],
			next: true,
		});
	});
});

/** [Claude] The bulk create sends the absences and the agents under the wire names. */
describe('AgentAbsenceAPI.addBulk', () => {
	it('sends items and agent ids in snake case', async () => {
		await AgentAbsenceAPI.addBulk({
			items: [
				{
					typeId: 'ABSENCE_TYPE_VACATION',
					dateFrom: '1791244800000',
					dateTo: '1791331200000',
				},
			],
			agentIds: [
				'1',
				'2',
			],
		});

		expect(agentAbsenceServiceCreateAgentsAbsences).toHaveBeenCalledWith({
			items: [
				{
					type_id: 'ABSENCE_TYPE_VACATION',
					date_from: '1791244800000',
					date_to: '1791331200000',
				},
			],
			agent_ids: [
				'1',
				'2',
			],
		});
	});
});
