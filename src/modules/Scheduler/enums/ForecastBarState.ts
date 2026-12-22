/** [Claude] Figma «Forecast Bar Item» State: the forecast bar is gray (`Target`); a planned bar is colored by how much of the forecast it covers. */
export const ForecastBarState = {
	/** [Claude] Gray: the forecast bar, the agents needed (Week and Month). */
	Target: 'target',
	/** [Claude] Red: planned less than 75% of the forecast. */
	Error: 'error',
	/** [Claude] Orange: planned 75–99% of the forecast. */
	Warning: 'warning',
	/** [Claude] Green: planned 100% of the forecast or more, or the forecast is 0. */
	Success: 'success',
} as const;

export type ForecastBarState =
	(typeof ForecastBarState)[keyof typeof ForecastBarState];
