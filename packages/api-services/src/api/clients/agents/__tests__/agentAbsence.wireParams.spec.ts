import { beforeEach, describe, expect, it, vi } from 'vitest';

const agentAbsenceServiceSearchAgentsAbsences = vi.fn(() =>
	Promise.resolve({
		data: {},
	}),
);

vi.mock('../../../../gen-wire', async (importOriginal) => ({
	...(await importOriginal<Record<string, unknown>>()),
	getAgentAbsenceService: () => ({
		agentAbsenceServiceSearchAgentsAbsences,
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
