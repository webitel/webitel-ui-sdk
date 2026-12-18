import { flushPromises, mount } from '@vue/test-utils';

import WtTooltipNew from '../wt-tooltip-new.vue';

const SHOW_DELAY_MS = 300;

/** each test starts well past the previous one, so no tooltip is "warm" */
let clock = 1_000_000;

const mountTooltip = (props = {}) =>
	mount(WtTooltipNew, {
		attachTo: document.body,
		props,
		slots: {
			activator: '<button class="trigger">trigger</button>',
			default: 'Tooltip text',
		},
	});

const findTooltip = () => document.body.querySelector('[role="tooltip"]');

const hover = async (wrapper, pointerType = 'mouse') => {
	await wrapper.find('.wt-tooltip-new').trigger('pointerenter', {
		pointerType,
	});
};

describe('WtTooltipNew', () => {
	let wrappers = [];

	const track = (wrapper) => {
		wrappers.push(wrapper);
		return wrapper;
	};

	beforeEach(() => {
		vi.useFakeTimers();
		clock += 60_000;
		vi.setSystemTime(clock);
	});

	afterEach(() => {
		for (const wrapper of wrappers) wrapper.unmount();
		wrappers = [];
		vi.useRealTimers();
	});

	it('renders the activator and no tooltip until hovered', () => {
		const wrapper = track(mountTooltip());

		expect(wrapper.find('.trigger').exists()).toBe(true);
		expect(findTooltip()).toBeNull();
	});

	it('puts the tooltip tokens on the page', () => {
		track(mountTooltip());

		const tokens = document.head.querySelector(
			'style[data-primevue-style-id="tooltip-directive-variables"]',
		);
		expect(tokens?.textContent).toContain('--p-tooltip-padding');
		expect(tokens?.textContent).toContain('--p-tooltip-max-width');
	});

	it('shows the tooltip ~300 ms after the cursor enters the trigger', async () => {
		const wrapper = track(mountTooltip());

		await hover(wrapper);
		vi.advanceTimersByTime(SHOW_DELAY_MS - 1);
		await flushPromises();
		expect(findTooltip()).toBeNull();

		vi.advanceTimersByTime(1);
		await flushPromises();
		expect(findTooltip().textContent).toContain('Tooltip text');
	});

	it('links the trigger to the tooltip with aria-describedby', async () => {
		const wrapper = track(mountTooltip());

		await hover(wrapper);
		vi.advanceTimersByTime(SHOW_DELAY_MS);
		await flushPromises();

		const { id } = findTooltip();
		expect(id).toBeTruthy();
		expect(wrapper.find('.wt-tooltip-new').attributes('aria-describedby')).toBe(
			id,
		);
	});

	it.each([
		[
			'the cursor leaves the trigger',
			(wrapper) => wrapper.find('.wt-tooltip-new').trigger('pointerleave'),
		],
		[
			'the trigger is clicked',
			(wrapper) => wrapper.find('.wt-tooltip-new').trigger('click'),
		],
		[
			'Esc is pressed',
			() =>
				document.dispatchEvent(
					new KeyboardEvent('keydown', {
						key: 'Escape',
					}),
				),
		],
		[
			'the page scrolls',
			() => window.dispatchEvent(new Event('scroll')),
		],
	])('hides at once when %s', async (_, act) => {
		const wrapper = track(mountTooltip());

		await hover(wrapper);
		vi.advanceTimersByTime(SHOW_DELAY_MS);
		await flushPromises();
		expect(findTooltip()).not.toBeNull();

		await act(wrapper);
		await flushPromises();
		expect(findTooltip()).toBeNull();
	});

	it('does not show when the cursor leaves before the delay', async () => {
		const wrapper = track(mountTooltip());

		await hover(wrapper);
		await wrapper.find('.wt-tooltip-new').trigger('pointerleave');
		vi.advanceTimersByTime(SHOW_DELAY_MS);
		await flushPromises();

		expect(findTooltip()).toBeNull();
	});

	it('does not show on touch screens', async () => {
		const wrapper = track(mountTooltip());

		await hover(wrapper, 'touch');
		vi.advanceTimersByTime(SHOW_DELAY_MS);
		await flushPromises();

		expect(findTooltip()).toBeNull();
	});

	it('does not show when disabled, and hides once disabled', async () => {
		const wrapper = track(mountTooltip());

		await hover(wrapper);
		vi.advanceTimersByTime(SHOW_DELAY_MS);
		await flushPromises();
		expect(findTooltip()).not.toBeNull();

		await wrapper.setProps({
			disabled: true,
		});
		expect(findTooltip()).toBeNull();

		await hover(wrapper);
		vi.advanceTimersByTime(SHOW_DELAY_MS);
		await flushPromises();
		expect(findTooltip()).toBeNull();
	});

	it('keeps one tooltip open: the next one replaces it without a delay', async () => {
		const first = track(mountTooltip());
		const second = track(
			mount(WtTooltipNew, {
				attachTo: document.body,
				slots: {
					activator: '<button>second</button>',
					default: 'Second text',
				},
			}),
		);

		await hover(first);
		vi.advanceTimersByTime(SHOW_DELAY_MS);
		await flushPromises();

		await hover(second);
		await flushPromises();

		const tooltips = document.body.querySelectorAll('[role="tooltip"]');
		expect(tooltips).toHaveLength(1);
		expect(tooltips[0].textContent).toContain('Second text');
	});
});
