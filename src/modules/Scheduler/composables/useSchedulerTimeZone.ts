import type { ComputedRef, InjectionKey } from 'vue';
import { inject } from 'vue';

/** [Claude] The calendar's zone, else the user's. */
export const schedulerTimeZoneKey: InjectionKey<ComputedRef<string>> = Symbol(
	'wt-scheduler-time-zone',
);

export const useSchedulerTimeZone = (): ComputedRef<string> => {
	const timeZone = inject(schedulerTimeZoneKey);
	if (!timeZone) {
		throw new Error('wt-scheduler: the time zone is not provided');
	}
	return timeZone;
};
