import type { WfmPlannedDay } from '@webitel/api-services/gen/models';
import { utcDayTimestampToIsoDay } from '@webitel/api-services/utils';

import { ForecastBarState } from '../enums/ForecastBarState';
import type { SchedulerForecast } from '../types/Scheduler';

/** [Claude] Hours and slots have `startAt`, days only `date`. */
interface ForecastItem {
	date?: string;
	startAt?: string;
	agents?: number;
}

interface ForecastAgents {
	forecast: number;
	planned: number;
}

const WARNING_SHARE = 0.75;

/** [Claude] Hours by start ms, days by `YYYY-MM-DD`: `[{ date: '1791244800000', agents: 29 }]` → `{ '2026-10-06': 29 }`. */
export const getAgentsByTime = (items: ForecastItem[] = []) =>
	Object.fromEntries(
		items.map((item) => [
			item.startAt ? Number(item.startAt) : utcDayTimestampToIsoDay(item.date),
			item.agents ?? 0,
		]),
	);

/** [Claude] `max` is the full bar height. */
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

export const getForecastTooltip = ({
	forecast,
	planned,
	t,
}: ForecastAgents & {
	t: (key: string) => string;
}) =>
	`${t('webitelUI.scheduler.forecast')}: ${forecast} / ${t('webitelUI.scheduler.planned')}: ${planned}`;

export const getForecastState = ({ planned, forecast }: ForecastAgents) => {
	if (planned >= forecast) return ForecastBarState.Success;
	return planned / forecast >= WARNING_SHARE
		? ForecastBarState.Warning
		: ForecastBarState.Error;
};
