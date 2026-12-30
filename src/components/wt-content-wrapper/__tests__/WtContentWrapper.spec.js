import { shallowMount } from '@vue/test-utils';

import { ComponentDensity } from '../../../enums';
import WtContentWrapper from '../wt-content-wrapper.vue';

describe('WtContentWrapper', () => {
	it('renders a component', () => {
		const wrapper = shallowMount(WtContentWrapper);
		expect(wrapper.classes('wt-content-wrapper')).toBe(true);
	});

	it('renders content via default slot', () => {
		const content = 'Content';
		const wrapper = shallowMount(WtContentWrapper, {
			slots: {
				default: content,
			},
		});
		expect(wrapper.text()).toBe(content);
	});

	it('aligns content to the left by default', () => {
		const wrapper = shallowMount(WtContentWrapper);
		expect(wrapper.classes('wt-content-wrapper--align-left')).toBe(true);
	});

	it('applies default density mode without density prop', () => {
		const wrapper = shallowMount(WtContentWrapper);
		expect(
			wrapper.classes(
				`wt-content-wrapper--density-${ComponentDensity.DEFAULT}`,
			),
		).toBe(true);
	});

	it.each(
		Object.values(ComponentDensity),
	)('applies %s density mode from density prop', (density) => {
		const wrapper = shallowMount(WtContentWrapper, {
			props: {
				density,
			},
		});
		expect(wrapper.classes(`wt-content-wrapper--density-${density}`)).toBe(
			true,
		);
	});

	it('is not scrollable by default', () => {
		const wrapper = shallowMount(WtContentWrapper);
		expect(wrapper.classes('wt-content-wrapper--scrollable')).toBe(false);
	});

	it('applies scrollable prop', () => {
		const wrapper = shallowMount(WtContentWrapper, {
			props: {
				scrollable: true,
			},
		});
		expect(wrapper.classes('wt-content-wrapper--scrollable')).toBe(true);
	});

	it('applies align prop', () => {
		const wrapper = shallowMount(WtContentWrapper, {
			props: {
				align: 'stretch',
			},
		});
		expect(wrapper.classes('wt-content-wrapper--align-stretch')).toBe(true);
	});
});
