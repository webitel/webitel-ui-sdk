import { type InjectionKey, inject, type Ref } from 'vue';

import type { SchedulerCellSelection } from '../types/Scheduler';

/**
 * [Claude] Read in cells, not in QCalendar slots: a value read in a slot re-renders the whole grid
 * (~40 ms per click), in a cell — only that cell.
 */
interface SchedulerGridState {
	activeCell: Ref<SchedulerCellSelection | null>;
	selectedIds: Ref<string[]>;
	forecastCollapsed: Ref<boolean>;
}

export const schedulerGridStateKey: InjectionKey<SchedulerGridState> = Symbol(
	'wt-scheduler-grid-state',
);

export const useSchedulerGridState = (): SchedulerGridState => {
	const state = inject(schedulerGridStateKey);
	if (!state) {
		throw new Error('wt-scheduler: the grid state is not provided');
	}
	return state;
};
