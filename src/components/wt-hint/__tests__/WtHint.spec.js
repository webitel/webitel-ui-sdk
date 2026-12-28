import { flushPromises, mount, shallowMount } from '@vue/test-utils';

import WtHint from '../wt-hint.vue';

describe('WtHint', () => {
	it('renders a component', () => {
		const wrapper = shallowMount(WtHint);
		expect(wrapper.isVisible()).toBe(true);
	});

	it('renders the default info icon color', async () => {
		const wrapper = mount(WtHint);
		await flushPromises();
		expect(
			wrapper
				.findComponent({
					name: 'wt-icon-btn',
				})
				.attributes('color'),
		).toBe('info');
	});

	it('applies a custom icon color', async () => {
		const wrapper = mount(WtHint, {
			props: {
				iconColor: 'error',
			},
		});
		await flushPromises();
		expect(
			wrapper
				.findComponent({
					name: 'wt-icon-btn',
				})
				.attributes('color'),
		).toBe('error');
	});

	const showTooltip = async (wrapper) => {
		await wrapper.find('.wt-hint').trigger('mouseenter');
		// [Claude] PrimeVue shows the tooltip in a setTimeout, even with no delay set
		await new Promise((resolve) => setTimeout(resolve));
		return document.body.querySelector('.p-tooltip-text')?.textContent;
	};

	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('shows the text prop in a tooltip on hover', async () => {
		const wrapper = mount(WtHint, {
			props: {
				text: 'Hint text',
			},
			attachTo: document.body,
		});

		expect(await showTooltip(wrapper)).toBe('Hint text');
	});
});
