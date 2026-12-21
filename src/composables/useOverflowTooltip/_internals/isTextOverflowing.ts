let canvasContext: OffscreenCanvasRenderingContext2D | null | undefined;

const measureTextWidth = (
	text: string,
	style: CSSStyleDeclaration,
): number | null => {
	if (canvasContext === undefined) {
		canvasContext =
			typeof OffscreenCanvas === 'undefined'
				? null
				: new OffscreenCanvas(0, 0).getContext('2d');
	}
	if (!canvasContext) return null;
	canvasContext.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
	return canvasContext.measureText(text).width;
};

/**
 * [Claude] whether the text an element shows is cut off. An `<input>` doesn't report
 * a cut-off placeholder through `scrollWidth`, so its value (or placeholder) is measured
 * against its content box; any other element compares `scrollWidth` with `clientWidth`.
 */
export const isTextOverflowing = (el: HTMLElement): boolean => {
	if (!(el instanceof HTMLInputElement)) return el.scrollWidth > el.clientWidth;

	const text = el.value || el.placeholder;
	if (!text) return false;

	const style = getComputedStyle(el);
	const textWidth = measureTextWidth(text, style);
	if (textWidth === null) return el.scrollWidth > el.clientWidth;

	const contentWidth =
		el.clientWidth -
		(Number.parseFloat(style.paddingLeft) || 0) -
		(Number.parseFloat(style.paddingRight) || 0);
	return textWidth > contentWidth;
};
