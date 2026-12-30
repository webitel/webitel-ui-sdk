import { describe, expect, it } from 'vitest';

import { getCellSelection, isActiveCell } from '../cell';

const resource = {
	id: '1',
	name: 'Agent 1',
	days: {
		'2026-10-06': {
			shifts: [],
		},
	},
};

describe('getCellSelection', () => {
	it('takes the agent, the day and its schedule from the click', () => {
		expect(
			getCellSelection({
				click: {
					scope: {
						resource,
						timestamp: {
							date: '2026-10-06',
							hour: 0,
						},
					},
					event: new MouseEvent('click'),
				},
			}),
		).toEqual({
			agent: {
				id: '1',
				name: 'Agent 1',
			},
			date: '2026-10-06',
			hour: 0,
			day: resource.days['2026-10-06'],
		});
	});
});

describe('isActiveCell', () => {
	const activeCell = {
		agent: {
			id: '1',
		},
		date: '2026-10-06',
		hour: 9,
	};

	it('is the cell of the same agent, day and hour', () => {
		expect(
			isActiveCell({
				activeCell,
				agentId: '1',
				timestamp: {
					date: '2026-10-06',
					hour: 9,
				},
			}),
		).toBe(true);
	});

	it('is not another hour of the same day', () => {
		expect(
			isActiveCell({
				activeCell,
				agentId: '1',
				timestamp: {
					date: '2026-10-06',
					hour: 10,
				},
			}),
		).toBe(false);
	});

	it('is none without an open popover', () => {
		expect(
			isActiveCell({
				activeCell: null,
				agentId: '1',
				timestamp: {
					date: '2026-10-06',
					hour: 9,
				},
			}),
		).toBe(false);
	});
});
