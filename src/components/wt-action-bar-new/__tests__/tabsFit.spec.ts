import { describe, expect, it } from 'vitest';

import { fitTabs, getTabsMinWidth, type TabsFitInput } from '../tabsFit';

// [Claude] 5 tabs × 100px, gaps 8, chip 40: all tabs = 532px, active + chip = 148px
const tabs: TabsFitInput = {
	tabWidths: [
		100,
		100,
		100,
		100,
		100,
	],
	tabGap: 8,
	chipWidth: 40,
	activeIndex: 0,
};

const fit = (available: number, patch: Partial<TabsFitInput> = {}) =>
	fitTabs(available, {
		...tabs,
		...patch,
	});

describe('fitTabs', () => {
	it('stage 1: all tabs fit', () => {
		expect(fit(532)).toEqual({
			visible: [
				0,
				1,
				2,
				3,
				4,
			],
			hidden: [],
		});
	});

	it('stage 2: tabs that do not fit go to chip', () => {
		// [Claude] budget 292 - 40 - 8 = 244 → 2 tabs (208)
		expect(fit(292)).toEqual({
			visible: [
				0,
				1,
			],
			hidden: [
				2,
				3,
				4,
			],
		});
	});

	it('keeps the active tab visible by swapping it with the last visible tab', () => {
		expect(
			fit(292, {
				activeIndex: 4,
			}),
		).toEqual({
			visible: [
				0,
				4,
			],
			hidden: [
				1,
				2,
				3,
			],
		});
	});

	it('shows at least the active tab even if nothing fits', () => {
		expect(
			fit(10, {
				activeIndex: 2,
			}).visible,
		).toEqual([
			2,
		]);
	});

	it('falls back to the first tab when there is no active one', () => {
		expect(
			fit(150, {
				activeIndex: -1,
			}).visible,
		).toEqual([
			0,
		]);
	});

	it('handles no tabs', () => {
		expect(
			fit(100, {
				tabWidths: [],
			}),
		).toEqual({
			visible: [],
			hidden: [],
		});
	});
});

describe('getTabsMinWidth', () => {
	it('is active tab + gap + chip when tabs are wider than that', () => {
		expect(getTabsMinWidth(tabs)).toBe(148);
	});

	it('uses the active tab width, not the first one', () => {
		expect(
			getTabsMinWidth({
				...tabs,
				tabWidths: [
					50,
					200,
					50,
				],
				activeIndex: 1,
			}),
		).toBe(248);
	});

	it('is all tabs when they are narrower than active + chip', () => {
		expect(
			getTabsMinWidth({
				...tabs,
				tabWidths: [
					100,
				],
			}),
		).toBe(100);
	});

	it('is 0 without tabs', () => {
		expect(
			getTabsMinWidth({
				...tabs,
				tabWidths: [],
			}),
		).toBe(0);
	});
});
