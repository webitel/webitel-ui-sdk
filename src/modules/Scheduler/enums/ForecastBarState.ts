/** [Claude] Figma «Forecast Bar Item» State. */
export const ForecastBarState = {
	/** [Claude] Gray: the forecast bar. */
	Target: 'target',
	/** [Claude] Red: planned < 75% of the forecast. */
	Error: 'error',
	/** [Claude] Orange: planned 75–99%. */
	Warning: 'warning',
	/** [Claude] Green: planned 100%+, or the forecast is 0. */
	Success: 'success',
} as const;

export type ForecastBarState =
	(typeof ForecastBarState)[keyof typeof ForecastBarState];
