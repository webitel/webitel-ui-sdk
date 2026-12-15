/**
 * [Claude] Figma "Forecast Bar Item", State: the grey forecast (Figma "Target") or planned, coloured by
 * its share of the forecast (US_05.11).
 */
export const SchedulerForecastState = {
	Forecast: 'forecast',
	Error: 'error',
	Warning: 'warning',
	Success: 'success',
} as const;

export type SchedulerForecastState =
	(typeof SchedulerForecastState)[keyof typeof SchedulerForecastState];
