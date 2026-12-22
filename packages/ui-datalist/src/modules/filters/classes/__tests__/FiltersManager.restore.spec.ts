import { describe, expect, it } from 'vitest';

import { createFiltersManager } from '../FiltersManager';

describe('FiltersManager restore from a snapshot', () => {
	it('keeps programmatic filters that are not restorable', () => {
		const manager = createFiltersManager({
			isRestorableName: (name) => name === 'createdAt',
		});
		manager.addFilter({
			name: 'agentId',
			value: '1',
		});

		manager.fromString(
			'{"agentId_val":"2","type_val":"x","createdAt_val":"today"}',
		);

		expect(manager.getAllValues()).toEqual({
			agentId: '1',
			createdAt: 'today',
		});

		manager.addFilter({
			name: 'type',
			value: 'screenshot',
		});
		expect(manager.getFilter('type')?.value).toBe('screenshot');
	});

	it('adds nothing from a snapshot that cannot be read', () => {
		const manager = createFiltersManager();

		for (const snapshot of [
			'not json',
			'null',
			'[1]',
		]) {
			manager.fromString(snapshot);
		}

		expect(manager.getAllKeys()).toEqual([]);
	});

	it('reads the suffix of a key only at its end', () => {
		const manager = createFiltersManager();

		manager.fromString('{"a_val_x_val":1,"b_lbl_c":2}');

		expect(manager.getAllValues()).toEqual({
			a_val_x: 1,
		});
	});

	it('drops a label that is not text and shortens a long one', () => {
		const manager = createFiltersManager();

		manager.fromString(
			JSON.stringify({
				x_val: 1,
				x_lbl: {},
				y_val: 2,
				y_lbl: 'a'.repeat(80),
			}),
		);

		expect(manager.getFilter('x')?.label).toBeUndefined();
		expect(manager.getFilter('y')?.label).toHaveLength(50);
	});
});
