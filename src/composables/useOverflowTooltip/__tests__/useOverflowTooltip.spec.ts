import { ref } from 'vue';

const setWidths = (
	el: HTMLElement,
	{
		scrollWidth,
		clientWidth,
	}: {
		scrollWidth: number;
		clientWidth: number;
	},
) => {
	Object.defineProperty(el, 'scrollWidth', {
		value: scrollWidth,
		configurable: true,
	});
	Object.defineProperty(el, 'clientWidth', {
		value: clientWidth,
		configurable: true,
	});
};

// [Claude] the canvas context is cached per module, so each test imports a fresh copy
const load = () => import('../useOverflowTooltip');
const loadMeasure = () => import('../_internals/isTextOverflowing');

describe('useOverflowTooltip', () => {
	beforeEach(() => {
		vi.resetModules();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	describe('isTextOverflowing', () => {
		it('compares scrollWidth with clientWidth for a non-input element', async () => {
			const { isTextOverflowing } = await loadMeasure();
			const span = document.createElement('span');

			setWidths(span, {
				scrollWidth: 120,
				clientWidth: 100,
			});
			expect(isTextOverflowing(span)).toBe(true);

			setWidths(span, {
				scrollWidth: 100,
				clientWidth: 100,
			});
			expect(isTextOverflowing(span)).toBe(false);
		});

		it('measures an input value against its content box', async () => {
			vi.stubGlobal(
				'OffscreenCanvas',
				class {
					getContext() {
						return {
							font: '',
							measureText: (text: string) => ({
								width: text.length * 10,
							}),
						};
					}
				},
			);
			const { isTextOverflowing } = await loadMeasure();
			const input = document.createElement('input');
			input.style.paddingLeft = '10px';
			input.style.paddingRight = '10px';
			document.body.append(input);
			setWidths(input, {
				scrollWidth: 0,
				clientWidth: 120,
			});

			input.value = '1234567890'; // 100px in a 100px content box
			expect(isTextOverflowing(input)).toBe(false);

			input.value = '12345678901'; // 110px
			expect(isTextOverflowing(input)).toBe(true);

			input.remove();
		});

		it('measures the placeholder of an empty input', async () => {
			vi.stubGlobal(
				'OffscreenCanvas',
				class {
					getContext() {
						return {
							font: '',
							measureText: (text: string) => ({
								width: text.length * 10,
							}),
						};
					}
				},
			);
			const { isTextOverflowing } = await loadMeasure();
			const input = document.createElement('input');
			setWidths(input, {
				scrollWidth: 0,
				clientWidth: 50,
			});

			input.placeholder = 'A long placeholder';
			expect(isTextOverflowing(input)).toBe(true);

			input.placeholder = '';
			expect(isTextOverflowing(input)).toBe(false);
		});

		it('falls back to scrollWidth for an input when there is no canvas', async () => {
			vi.stubGlobal('OffscreenCanvas', undefined);
			const { isTextOverflowing } = await loadMeasure();
			const input = document.createElement('input');
			input.value = 'value';

			setWidths(input, {
				scrollWidth: 200,
				clientWidth: 100,
			});
			expect(isTextOverflowing(input)).toBe(true);
		});
	});

	describe('useOverflowTooltip', () => {
		const hover = (el: HTMLElement) =>
			({
				currentTarget: el,
			}) as unknown as MouseEvent;

		it('enables the tooltip only after a hover finds the text cut off', async () => {
			const { useOverflowTooltip } = await load();
			const span = document.createElement('span');
			const { overflowTooltip, checkOverflow } = useOverflowTooltip(
				() => 'Full text',
				(el) => el,
			);

			expect(overflowTooltip.value).toEqual({
				value: 'Full text',
				disabled: true,
			});

			setWidths(span, {
				scrollWidth: 120,
				clientWidth: 100,
			});
			checkOverflow(hover(span));
			expect(overflowTooltip.value).toEqual({
				value: 'Full text',
				disabled: false,
			});

			setWidths(span, {
				scrollWidth: 100,
				clientWidth: 100,
			});
			checkOverflow(hover(span));
			expect(overflowTooltip.value.disabled).toBe(true);
		});

		it('measures the input inside the hovered element by default', async () => {
			const { useOverflowTooltip } = await load();
			const wrapper = document.createElement('span');
			const input = document.createElement('input');
			input.value = 'value';
			wrapper.append(input);
			setWidths(wrapper, {
				scrollWidth: 0,
				clientWidth: 0,
			});
			setWidths(input, {
				scrollWidth: 200,
				clientWidth: 100,
			});

			const { overflowTooltip, checkOverflow } = useOverflowTooltip(
				() => 'value',
			);
			checkOverflow(hover(wrapper));
			expect(overflowTooltip.value.disabled).toBe(false);
		});

		it('shows what a hovered input displays, e.g. a formatted number', async () => {
			const { useOverflowTooltip } = await load();
			const input = document.createElement('input');
			input.value = '1,000,000';
			setWidths(input, {
				scrollWidth: 200,
				clientWidth: 100,
			});

			const { overflowTooltip, checkOverflow } = useOverflowTooltip(
				() => '1000000',
			);
			checkOverflow(hover(input));
			expect(overflowTooltip.value).toEqual({
				value: '1,000,000',
				disabled: false,
			});
		});

		it("never shows an input's own value when the text is empty", async () => {
			const { useOverflowTooltip } = await load();
			const input = document.createElement('input');
			input.value = 'secret';
			setWidths(input, {
				scrollWidth: 200,
				clientWidth: 100,
			});

			const { overflowTooltip, checkOverflow } = useOverflowTooltip(() => '');
			checkOverflow(hover(input));
			expect(overflowTooltip.value.value).toBe('');
		});

		it('follows a reactive text and gives an empty value for no text', async () => {
			const { useOverflowTooltip } = await load();
			const text = ref<string | null>('First');
			const { overflowTooltip } = useOverflowTooltip(text);

			expect(overflowTooltip.value.value).toBe('First');
			text.value = null;
			expect(overflowTooltip.value.value).toBe('');
		});
	});
});
