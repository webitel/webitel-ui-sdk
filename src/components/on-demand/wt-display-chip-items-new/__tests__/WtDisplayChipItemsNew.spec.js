import { flushPromises, mount } from '@vue/test-utils';

import WtDisplayChipItemsNew from '../wt-display-chip-items-new.vue';

const SHOW_DELAY_MS = 300;

/** each test starts well past the previous one, so no tooltip is "warm" */
let clock = 2_000_000;

const makeItems = (count) =>
	Array.from(
		{
			length: count,
		},
		(_, index) => ({
			id: index + 1,
			name: `value ${index + 1}`,
		}),
	);

const findTooltip = () => document.body.querySelector('[role="tooltip"]');
const findMenuOptions = () =>
	document.body.querySelectorAll('.wt-context-menu-new__option');

describe('WtDisplayChipItemsNew', () => {
	let wrapper;

	const mountItems = async (props) => {
		wrapper = mount(WtDisplayChipItemsNew, {
			attachTo: document.body,
			// PrimeVue emits show/hide from transition hooks, which the default stub skips
			global: {
				stubs: {
					transition: false,
				},
			},
			props,
		});
		await flushPromises();
		return wrapper;
	};

	const hover = async (selector) => {
		await wrapper.find(selector).trigger('pointerenter', {
			pointerType: 'mouse',
		});
		vi.advanceTimersByTime(SHOW_DELAY_MS);
		await flushPromises();
	};

	const findChip = () => wrapper.find('.wt-display-chip-items-new__chip');
	const hoverChip = () =>
		hover('.wt-display-chip-items-new__more .wt-tooltip-new');

	beforeEach(() => {
		vi.useFakeTimers();
		clock += 60_000;
		vi.setSystemTime(clock);
	});

	afterEach(() => {
		wrapper?.unmount();
		wrapper = undefined;
		vi.useRealTimers();
	});

	it('shows the value and a "+N" chip counting the hidden values', async () => {
		await mountItems({
			value: 'main value',
			items: makeItems(2),
		});

		expect(wrapper.text()).toContain('main value');
		expect(findChip().text()).toBe('+2');
	});

	it('shows no chip when nothing is hidden', async () => {
		await mountItems({
			value: 'main value',
			items: [],
		});

		expect(findChip().exists()).toBe(false);
	});

	it('caps the chip at "+99"', async () => {
		await mountItems({
			value: 'main value',
			items: makeItems(150),
		});

		expect(findChip().text()).toBe('+99');
	});

	it('always shows the full value in a tooltip when the value is hovered', async () => {
		await mountItems({
			value: 'a.very.long.address@example.com',
			items: makeItems(1),
		});

		await hover('.wt-display-chip-items-new__value');

		expect(findTooltip().textContent.trim()).toBe(
			'a.very.long.address@example.com',
		);
	});

	describe('with an action on the values', () => {
		it('hovering the chip shows "+ N more"', async () => {
			await mountItems({
				value: 'main value',
				items: makeItems(3),
				actionable: true,
			});

			await hoverChip();

			expect(findTooltip().textContent.trim()).toBe('+ 3 more');
		});

		it('a click opens a menu of the hidden values only', async () => {
			const items = makeItems(2);
			await mountItems({
				value: 'main value',
				items,
				actionable: true,
			});

			await findChip().trigger('click');
			await flushPromises();

			const options = [
				...findMenuOptions(),
			].map((option) => option.textContent.trim());
			expect(options).toEqual([
				'value 1',
				'value 2',
			]);
		});

		it('emits the picked hidden value', async () => {
			const items = makeItems(2);
			await mountItems({
				value: 'main value',
				items,
				actionable: true,
			});

			await findChip().trigger('click');
			await flushPromises();
			findMenuOptions()[1].click();
			await flushPromises();

			expect(wrapper.emitted('select')[0][0]).toEqual(items[1]);
		});

		it('shows an unavailable value as a disabled option', async () => {
			await mountItems({
				value: 'main value',
				items: [
					{
						name: 'value 1',
						disabled: true,
					},
				],
				actionable: true,
			});

			await findChip().trigger('click');
			await flushPromises();

			expect(findMenuOptions()[0].disabled).toBe(true);
		});

		it('does not show the chip tooltip while the menu is open', async () => {
			await mountItems({
				value: 'main value',
				items: makeItems(2),
				actionable: true,
			});

			await findChip().trigger('click');
			await flushPromises();
			await hoverChip();

			expect(findTooltip()).toBeNull();
		});
	});

	describe('without an action on the values', () => {
		it('hovering the chip lists every hidden value when there are five or fewer', async () => {
			await mountItems({
				value: 'main value',
				items: makeItems(5),
			});

			await hoverChip();

			const lines = [
				...findTooltip().querySelectorAll('div'),
			].map((line) => line.textContent.trim());
			expect(lines).toEqual([
				'value 1',
				'value 2',
				'value 3',
				'value 4',
				'value 5',
			]);
		});

		it('lists four values and "+ N more" when there are more than five', async () => {
			await mountItems({
				value: 'main value',
				items: makeItems(7),
			});

			await hoverChip();

			const lines = [
				...findTooltip().querySelectorAll('div'),
			].map((line) => line.textContent.trim());
			expect(lines).toEqual([
				'value 1',
				'value 2',
				'value 3',
				'value 4',
				'+ 3 more',
			]);
		});

		it('a click on the chip opens nothing', async () => {
			await mountItems({
				value: 'main value',
				items: makeItems(2),
			});

			await findChip().trigger('click');
			await flushPromises();

			expect(findMenuOptions()).toHaveLength(0);
		});
	});
});
