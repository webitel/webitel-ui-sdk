import type { WfmPlannedDay } from '@webitel/api-services/gen/models';
import { utcDayTimestampToIsoDay } from '@webitel/api-services/utils';

import { ForecastBarState } from '../enums/ForecastBarState';
import type { SchedulerForecast } from '../types/Scheduler';

/** [Claude] A forecast or planned day, hour or slot: hours and slots have `startAt`, days only `date`. */
interface ForecastItem {
	date?: string;
	startAt?: string;
	agents?: number;
}

/** [Claude] The agents needed and the agents planned. */
interface ForecastAgents {
	forecast: number;
	planned: number;
}

/** [Claude] Planned below 75% of the forecast is red, from 75% — orange. */
const WARNING_SHARE = 0.75;

/**
 * [Claude] Agents by start for hours and slots, by `YYYY-MM-DD` for days:
 * `[{ startAt: '1791277200000', agents: 5 }]` → `{ 1791277200000: 5 }`, `[{ date: '1791244800000', agents: 29 }]` → `{ '2026-10-06': 29 }`.
 */
export const getAgentsByTime = (items: ForecastItem[] = []) =>
	Object.fromEntries(
		items.map((item) => [
			item.startAt ? Number(item.startAt) : utcDayTimestampToIsoDay(item.date),
			item.agents ?? 0,
		]),
	);

/** [Claude] Week and Month: forecast and planned by `YYYY-MM-DD`, and `max` — the full bar height. */
export const getForecastByDays = ({
	forecast,
	planned,
}: {
	forecast?: SchedulerForecast['days'];
	planned?: WfmPlannedDay[];
}) => {
	const forecastDays = getAgentsByTime(forecast);
	const plannedDays = getAgentsByTime(planned);
	return {
		forecast: forecastDays,
		planned: plannedDays,
		max: Math.max(
			0,
			...Object.values(forecastDays),
			...Object.values(plannedDays),
		),
	};
};

/** [Claude] The planned bar's color: covered — green, from 75% — orange, less — red. */
export const getForecastState = ({ planned, forecast }: ForecastAgents) => {
	if (planned >= forecast) return ForecastBarState.Success;
	return planned / forecast >= WARNING_SHARE
		? ForecastBarState.Warning
		: ForecastBarState.Error;
};
