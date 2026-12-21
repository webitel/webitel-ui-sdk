import { computed, type MaybeRefOrGetter, ref, toValue } from 'vue';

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

const findInput = (el: HTMLElement): HTMLElement =>
	el instanceof HTMLInputElement ? el : (el.querySelector('input') ?? el);

/**
 * [Claude] a `v-tooltip` value that shows `text` only while it is cut off with an ellipsis.
 * Bind `overflowTooltip` with `v-tooltip` and `checkOverflow` on `pointerenter` of the same
 * element: the check runs on every hover, so it follows resizes. Not on `mouseenter`: a change
 * re-renders between listeners, and v-tooltip's re-bound `mouseenter` misses that hover. `getClippingElement`
 * picks the element that cuts the text — by default the hovered input, or the input inside it.
 * An empty `text` shows nothing, which also keeps hidden values (passwords) out of the tooltip.
 */
export const useOverflowTooltip = (
	text: MaybeRefOrGetter<string | null | undefined>,
	getClippingElement: (el: HTMLElement) => HTMLElement | null = findInput,
) => {
	const isOverflowing = ref(false);

	const checkOverflow = (event: MouseEvent) => {
		const el = getClippingElement(event.currentTarget as HTMLElement);
		isOverflowing.value = !!el && isTextOverflowing(el);
	};

	const overflowTooltip = computed(() => ({
		value: toValue(text) ?? '',
		disabled: !isOverflowing.value,
	}));

	return {
		overflowTooltip,
		checkOverflow,
	};
};
