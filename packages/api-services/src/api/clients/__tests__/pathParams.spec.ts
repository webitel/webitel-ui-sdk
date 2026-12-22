import { beforeEach, describe, expect, it, vi } from 'vitest';

const adapter = vi.hoisted(() =>
	vi.fn(async (config) => ({
		config,
		data: {},
		headers: {},
		status: 200,
		statusText: '',
	})),
);

vi.mock('axios', async (importOriginal) => {
	const original = await importOriginal<typeof import('axios')>();
	original.default.defaults.adapter = adapter;
	return original;
});

const {
	AgentSkillsAPI,
	FileServicesAPI,
	FlowsAPI,
	GatewaysAPI,
	RolesAPI,
	UsersAPI,
} = await import('../index');

describe('ids in request paths', () => {
	beforeEach(() => {
		adapter.mockClear();
	});

	it.each<
		[
			string,
			() => Promise<unknown>,
		]
	>([
		[
			'FlowsAPI.update',
			() =>
				FlowsAPI.update({
					itemId: '../../calendars/1',
					itemInstance: {},
				}),
		],
		[
			'FlowsAPI.get',
			() =>
				FlowsAPI.get({
					itemId: '../../x',
				}),
		],
		[
			'FlowsAPI.delete',
			() =>
				FlowsAPI.delete({
					id: '../../x',
				}),
		],
		[
			'AgentSkillsAPI.delete',
			() =>
				AgentSkillsAPI.delete({
					parentId: '1/../../queues/7?',
					id: 1,
				}),
		],
		[
			'AgentSkillsAPI.delete with a query in the id',
			() =>
				AgentSkillsAPI.delete({
					parentId: '7?',
					id: 1,
				}),
		],
		[
			'FileServicesAPI.getScreenRecordingsByAgent',
			() =>
				FileServicesAPI.getScreenRecordingsByAgent({
					agentId: '../../call_center/agents?',
				}),
		],
		[
			'UsersAPI.update',
			() =>
				UsersAPI.update({
					itemId: '1/../../roles/7',
					itemInstance: {},
				}),
		],
		[
			'RolesAPI.delete',
			() =>
				RolesAPI.delete({
					id: '1/../../users/7',
				}),
		],
	])('%s is rejected before the request', async (_name, request) => {
		await expect(request()).rejects.toThrow('Request path must not contain');
		expect(adapter).not.toHaveBeenCalled();
	});

	it('encodes the id in hand-written clients', async () => {
		await RolesAPI.delete({
			id: '7?a#b/c%',
		});
		await GatewaysAPI.delete({
			id: '7?a',
		});
		await UsersAPI.delete({
			id: 7,
		});

		expect(adapter.mock.calls.map(([{ url }]) => url)).toEqual([
			'/roles/7%3Fa%23b%2Fc%25',
			'/sip/gateways/7%3Fa',
			'/users/7?permanent=true',
		]);
	});
});
