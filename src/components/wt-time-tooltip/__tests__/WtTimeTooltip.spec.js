import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';

import WtTimeTooltip from '../wt-time-tooltip.vue';

describe('WtTimeTooltip', () => {
	beforeEach(() => {
		localStorage.setItem('user-timezone-setting', 'Africa/Addis_Ababa');
	});

	afterEach(() => {
		localStorage.removeItem('user-timezone-setting');
		document.body.innerHTML = '';
	});

	const showTooltip = async (wrapper) => {
		await nextTick();
		await wrapper.find('.wt-time-tooltip').trigger('mouseenter');
		// [Claude] PrimeVue shows the tooltip in a setTimeout, even with no delay set
		await new Promise((resolve) => setTimeout(resolve));
		return document.body.querySelector('.p-tooltip-text')?.textContent;
	};

	it('shows the operator zone when no label is passed', async () => {
		const wrapper = mount(WtTimeTooltip, {
			props: {
				text: '15.10.2026, 14:19:00',
			},
			attachTo: document.body,
		});

		expect(wrapper.text()).toContain('15.10.2026, 14:19:00');
		expect(await showTooltip(wrapper)).toContain('Africa/Addis_Ababa 03:00');
	});

	it('shows an explicit zone caption as-is', async () => {
		const wrapper = mount(WtTimeTooltip, {
			props: {
				text: '09:00',
				label: 'Europe/Kyiv 02:00',
			},
			attachTo: document.body,
		});

		const tooltip = await showTooltip(wrapper);
		expect(tooltip).toContain('Europe/Kyiv 02:00');
		expect(tooltip).not.toContain('Africa/Addis_Ababa');
	});

	it('renders nothing when the time is empty', () => {
		const wrapper = mount(WtTimeTooltip, {
			props: {
				text: '',
			},
		});

		expect(wrapper.text()).toBe('');
		expect(wrapper.find('.wt-time-tooltip').exists()).toBe(false);
	});
});
