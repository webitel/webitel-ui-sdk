/**
 * [Claude] Pure math for `wt-action-bar-new-tabs` (DES-804 "Адаптивність"). No DOM here.
 *
 * Stages:
 * 1. Everything fits → all tabs visible.
 * 2. Actions collide with tabs → tabs that do not fit go into chip «+N» (`fitTabs`);
 *    the active tab is never hidden: it takes the place of the last visible tab.
 * 3. Even 1 tab + chip does not fit next to actions → actions move to the 2nd row.
 *    CSS: tabs get `min-width` = `getTabsMinWidth`, the bar's flex-wrap does the rest.
 * 4. Actions wider than a row wrap by themselves (CSS flex-wrap).
 */

/**
 * [Claude] One tab (activity) of the layout. Shape matches `wt-tabs` tabs,
 * so a parent can swap `wt-tabs` for `wt-action-bar-new` 1:1.
 */
export interface ActionBarNewTab {
	value: string;
	text: string;
	icon?: string;
	badge?: string | number;
	disabled?: boolean;
	[key: string]: unknown;
}

export interface TabsFitInput {
	/** natural width of every tab, in tabs order */
	tabWidths: number[];
	/** gap between tabs and between last tab and chip */
	tabGap: number;
	chipWidth: number;
	/** index of the active tab in tabs, -1 if none */
	activeIndex: number;
}

export interface TabsFit {
	/** indices of visible tabs, in render order (active may be moved to the end) */
	visible: number[];
	/** indices of tabs in chip «+N», in tabs order */
	hidden: number[];
}

const widthWithGaps = (widths: number[], gap: number): number =>
	widths.reduce((sum, width) => sum + width, 0) +
	gap * Math.max(widths.length - 1, 0);

const normalizeActive = (activeIndex: number, count: number): number =>
	activeIndex >= 0 && activeIndex < count ? activeIndex : 0;

/**
 * [Claude] Smallest width the tabs group can live with:
 * all tabs if they are narrower than that, otherwise active tab + chip.
 */
export const getTabsMinWidth = ({
	tabWidths,
	tabGap,
	chipWidth,
	activeIndex,
}: TabsFitInput): number => {
	if (!tabWidths.length) return 0;
	const active = normalizeActive(activeIndex, tabWidths.length);
	return Math.min(
		widthWithGaps(tabWidths, tabGap),
		tabWidths[active] + tabGap + chipWidth,
	);
};

export const fitTabs = (
	available: number,
	{ tabWidths, tabGap, chipWidth, activeIndex }: TabsFitInput,
): TabsFit => {
	const all = tabWidths.map((_, index) => index);

	if (widthWithGaps(tabWidths, tabGap) <= available) {
		return {
			visible: all,
			hidden: [],
		};
	}

	const active = normalizeActive(activeIndex, tabWidths.length);
	const budget = available - chipWidth - tabGap;
	const widthOf = (indices: number[]) =>
		widthWithGaps(
			indices.map((index) => tabWidths[index]),
			tabGap,
		);

	// [Claude] greedy prefix of tabs that fits next to the chip
	const visible: number[] = [];
	for (const index of all) {
		if (
			widthOf([
				...visible,
				index,
			]) > budget
		)
			break;
		visible.push(index);
	}

	// [Claude] active tab must stay visible: drop tabs from the end until it fits, then append it
	if (!visible.includes(active)) {
		while (
			visible.length &&
			widthOf([
				...visible,
				active,
			]) > budget
		) {
			visible.pop();
		}
		visible.push(active);
	}

	return {
		visible,
		hidden: all.filter((index) => !visible.includes(index)),
	};
};
