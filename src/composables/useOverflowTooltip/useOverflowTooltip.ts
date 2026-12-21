import { computed, type MaybeRefOrGetter, ref, toValue } from 'vue';
import { isTextOverflowing } from './_internals/isTextOverflowing';

const findInput = (el: HTMLElement): HTMLElement =>
	el instanceof HTMLInputElement ? el : (el.querySelector('input') ?? el);

/**
 * [Claude] a `v-tooltip` value that shows `text` only while it is cut off with an ellipsis.
 * Bind `overflowTooltip` with `v-tooltip` and `checkOverflow` on `pointerenter` of the same
 * element: the check runs on every hover, so it follows resizes. Not on `mouseenter`: a change
 * re-renders between listeners, and v-tooltip's re-bound `mouseenter` misses that hover. `getClippingElement`
 * picks the element that cuts the text — by default the hovered input, or the input inside it.
 * An input's tooltip shows what the input displays (e.g. a formatted number), unless `text`
 * is empty: then it shows nothing, which keeps hidden values (passwords) out of the tooltip.
 */
export const useOverflowTooltip = (
	text: MaybeRefOrGetter<string | null | undefined>,
	getClippingElement: (el: HTMLElement) => HTMLElement | null = findInput,
) => {
	const isOverflowing = ref(false);
	const shownText = ref('');

	const checkOverflow = (event: MouseEvent) => {
		const el = getClippingElement(event.currentTarget as HTMLElement);
		isOverflowing.value = !!el && isTextOverflowing(el);
		shownText.value =
			el instanceof HTMLInputElement ? el.value || el.placeholder : '';
	};

	const overflowTooltip = computed(() => {
		const value = toValue(text) ?? '';
		return {
			value: value && shownText.value ? shownText.value : value,
			disabled: !isOverflowing.value,
		};
	});

	return {
		overflowTooltip,
		checkOverflow,
	};
};
