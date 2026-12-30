import { getUserTimeZone } from '@webitel/api-services/utils';
import { type ComputedRef, computed, type InjectionKey, inject } from 'vue';

/** [Claude] `wt-scheduler` provides under it the zone of its parts: the calendar's, else the user's. */
export const schedulerTimeZoneKey: InjectionKey<ComputedRef<string>> = Symbol(
	'wt-scheduler-time-zone',
);

/**
 * [Claude] The zone `wt-scheduler` gives its parts; outside it (e.g. `wt-scheduler-date-navigator` alone) — the user's zone.
 * The fallback is a factory (`true`): made only when nothing is provided, not in every cell.
 */
export const useSchedulerTimeZone = () =>
	inject(schedulerTimeZoneKey, () => computed(() => getUserTimeZone()), true);
