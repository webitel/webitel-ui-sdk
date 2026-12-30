import { describe, expect, it } from 'vitest';

import { ForecastBarState } from '../../enums/ForecastBarState';
import {
	getAgentsByTime,
	getForecastByDays,
	getForecastState,
} from '../forecast';

describe('getAgentsByTime', () => {
	it('keys hours and slots by their start', () => {
		expect(
			getAgentsByTime([
				{
					startAt: '1791277200000',
					agents: 5,
				},
			]),
		).toEqual({
			1791277200000: 5,
		});
	});

	it('keys days by the day', () => {
		expect(
			getAgentsByTime([
				{
					date: String(Date.UTC(2026, 9, 6)),
					agents: 29,
				},
			]),
		).toEqual({
			'2026-10-06': 29,
		});
	});
});

describe('getForecastByDays', () => {
	it('takes the biggest of the forecast and the planned as the full bar', () => {
		const day = String(Date.UTC(2026, 9, 6));
		expect(
			getForecastByDays({
				forecast: [
					{
						date: day,
						agents: 32,
					},
				],
				planned: [
					{
						date: day,
						agents: 40,
					},
				],
			}).max,
		).toBe(40);
	});

	it('gives 0 as the full bar without days', () => {
		expect(getForecastByDays({}).max).toBe(0);
	});
});

describe('getForecastState', () => {
	it('is green when the planned cover the forecast', () => {
		expect(
			getForecastState({
				forecast: 10,
				planned: 10,
			}),
		).toBe(ForecastBarState.Success);
	});

	it('is orange from 75% of the forecast', () => {
		expect(
			getForecastState({
				forecast: 20,
				planned: 15,
			}),
		).toBe(ForecastBarState.Warning);
	});

	it('is red below 75% of the forecast', () => {
		expect(
			getForecastState({
				forecast: 20,
				planned: 14,
			}),
		).toBe(ForecastBarState.Error);
	});
});
