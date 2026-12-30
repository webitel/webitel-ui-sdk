import { getToday } from '@webitel/api-services/utils';
import { computed } from 'vue';

import { toAgentsWithDays } from '../scripts/agentsWithDays';
import { getForecastByDays } from '../scripts/forecast';
import { getDayClass, getHolidayDays } from '../scripts/period';
import type { SchedulerDayScope, SchedulerViewProps } from '../types/Scheduler';
import { useSchedulerTimeZone } from './useSchedulerTimeZone';

/** [Claude] Shared by Week and Month views; they may become one view later. */
export const useSchedulerDaysGrid = ({
	props,
}: {
	props: SchedulerViewProps;
}) => {
	const timeZone = useSchedulerTimeZone();

	const agents = computed(() => toAgentsWithDays(props.agents));

	const forecastDays = computed(() =>
		getForecastByDays({
			forecast: props.forecast?.days,
			planned: props.planned?.days,
		}),
	);

	/** [Claude] A computed: the calendar zone comes after the first render. */
	const today = computed(() => getToday(timeZone.value));

	const holidayDays = computed(() => getHolidayDays(props.holidays));

	/** [Claude] Called for every agent and day, so no date parsing here. */
	const getScopeDayClass = ({ scope }: SchedulerDayScope) =>
		getDayClass({
			date: scope.timestamp.date,
			weekday: scope.timestamp.weekday,
			today: today.value,
			calendar: props.calendar,
			holidayDays: holidayDays.value,
		});

	return {
		agents,
		forecastDays,
		getScopeDayClass,
	};
};
