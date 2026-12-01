import { describe, expect, it } from 'vitest';

import { IconAction } from '../../../enums';
import { tableActionsOrder } from '../../wt-action-bar/WtActionBarActionsOrder';
import { getActionBarNewItemOrder } from '../useActionBarNewOrder';

describe('getActionBarNewItemOrder', () => {
	// [Claude] same order as the old wt-action-bar
	it('gives actions 1..N by the old table order', () => {
		expect(tableActionsOrder.map(getActionBarNewItemOrder)).toEqual(
			tableActionsOrder.map((_, index) => index + 1),
		);
	});

	// [Claude] search / switchers / custom stay first, like in the old bar
	it('gives 0 to items not in the order', () => {
		expect(getActionBarNewItemOrder(null)).toBe(0);
		expect(getActionBarNewItemOrder(undefined)).toBe(0);
		expect(getActionBarNewItemOrder('my-switcher')).toBe(0);
		expect(getActionBarNewItemOrder(IconAction.EDIT)).toBe(0);
	});
});
