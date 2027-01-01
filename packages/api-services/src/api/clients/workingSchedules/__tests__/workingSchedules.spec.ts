import { beforeEach, describe, expect, it, vi } from 'vitest';

const wireItem = {
	id: '1',
	name: 'October',
	team: {
		id: '101',
		name: 'Support',
	},
	start_date_at: '1790812800000',
	total_agents: '3',
	state: 'WORKING_SCHEDULE_STATE_DRAFT',
	etag: 'e1',
};

const itemResponse = () =>
	Promise.resolve({
		data: {
			item: wireItem,
		},
	});

const service = {
	workingScheduleServiceSearchWorkingSchedule: vi.fn(() =>
		Promise.resolve({
			data: {
				items: [
					wireItem,
				],
				next: true,
			},
		}),
	),
	workingScheduleServiceReadWorkingSchedule: vi.fn(itemResponse),
	workingScheduleServiceCreateWorkingSchedule: vi.fn(itemResponse),
	workingScheduleServiceUpdateWorkingSchedule: vi.fn(itemResponse),
	workingScheduleServiceUpdateWorkingScheduleBlockOutsideActivity:
		vi.fn(itemResponse),
	workingScheduleServiceDeleteWorkingSchedule: vi.fn(() =>
		Promise.resolve({
			data: {},
		}),
	),
};

vi.mock('../../../../gen-wire', async (importOriginal) => ({
	...(await importOriginal<Record<string, unknown>>()),
	getWorkingScheduleService: () => service,
}));

const { WorkingSchedulesAPI } = await import('../workingSchedules');

const formItem = {
	id: '1',
	name: 'October',
	team: {
		id: '101',
		name: 'Support',
	},
	startDateAt: '1790812800000',
	state: 'WORKING_SCHEDULE_STATE_DRAFT',
	totalAgents: '3',
	etag: 'e1',
};

describe('WorkingSchedulesAPI', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('getList sends the search as `q` and the register filters as team_id and state', async () => {
		const { items, next } = await WorkingSchedulesAPI.getList({
			search: 'oct',
			team: [
				'101',
			],
			workingScheduleState: [
				'WORKING_SCHEDULE_STATE_DRAFT',
			],
			page: 2,
			size: 10,
		});

		expect(
			service.workingScheduleServiceSearchWorkingSchedule,
		).toHaveBeenCalledWith({
			q: 'oct*',
			team_id: [
				'101',
			],
			state: [
				'WORKING_SCHEDULE_STATE_DRAFT',
			],
			page: 2,
			size: 10,
		});
		expect(items[0].totalAgents).toBe('3');
		expect(next).toBe(true);
	});

	it('get unwraps the `item` envelope', async () => {
		const item = await WorkingSchedulesAPI.get({
			itemId: '1',
		});
		expect(item.startDateAt).toBe('1790812800000');
	});

	it('add and update send only the fields the client sets', async () => {
		await WorkingSchedulesAPI.add({
			itemInstance: formItem,
		});
		await WorkingSchedulesAPI.update({
			itemId: '1',
			itemInstance: formItem,
		});

		const expected = {
			item: {
				name: 'October',
				team: {
					id: '101',
					name: 'Support',
				},
				start_date_at: '1790812800000',
				etag: 'e1',
			},
		};
		expect(
			service.workingScheduleServiceCreateWorkingSchedule.mock.calls[0],
		).toEqual([
			expected,
		]);
		expect(
			service.workingScheduleServiceUpdateWorkingSchedule.mock.calls[0],
		).toEqual([
			'1',
			expected,
		]);
	});

	it('updateBlockOutsideActivity sends the flag with the etag', async () => {
		await WorkingSchedulesAPI.updateBlockOutsideActivity({
			itemId: '1',
			blockOutsideActivity: true,
			etag: 'e1',
		});

		expect(
			service.workingScheduleServiceUpdateWorkingScheduleBlockOutsideActivity,
		).toHaveBeenCalledWith('1', {
			block_outside_activity: true,
			etag: 'e1',
		});
	});

	it('delete sends the id', async () => {
		await WorkingSchedulesAPI.delete({
			id: '1',
		});

		expect(
			service.workingScheduleServiceDeleteWorkingSchedule,
		).toHaveBeenCalledWith('1');
	});
});
