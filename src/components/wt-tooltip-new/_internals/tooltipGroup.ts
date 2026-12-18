/**
 * Only one tooltip is open at a time. When the cursor moves straight from one
 * trigger to another (e.g. from a cell value to its "+N" chip), the next
 * tooltip shows at once, with no second show delay.
 * [WS-194](https://webitel.atlassian.net/browse/WS-194)
 */

/** How long after a tooltip closes the next one still skips the delay */
const WARM_WINDOW_MS = 300;

let activeHide: (() => void) | null = null;
let lastClosedAt = 0;

export const tooltipGroup = {
	/** Registers the tooltip that is opening and closes the open one */
	open(hide: () => void) {
		if (activeHide && activeHide !== hide) activeHide();
		activeHide = hide;
	},
	close(hide: () => void) {
		if (activeHide !== hide) return;
		activeHide = null;
		lastClosedAt = Date.now();
	},
	/** True while a tooltip is open or has just closed */
	isWarm() {
		return activeHide !== null || Date.now() - lastClosedAt < WARM_WINDOW_MS;
	},
};
