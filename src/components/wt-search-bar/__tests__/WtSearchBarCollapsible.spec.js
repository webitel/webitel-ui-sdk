import { mount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';

import { useValidation } from '../../../mixins/validationMixin/useValidation';
import WtSearchBar from '../wt-search-bar.vue';

vi.mock('../../../mixins/validationMixin/useValidation');
useValidation.mockImplementation(() => ({
	isValidation: ref(false),
	invalid: ref(false),
	validationText: ref(''),
}));

const mountBar = (props = {}) =>
	mount(WtSearchBar, {
		props: {
			collapsible: true,
			...props,
		},
		attachTo: document.body,
	});

const isCollapsed = (wrapper) =>
	wrapper.classes().includes('wt-search-bar--collapsed');

describe('WtSearchBar collapsible', () => {
	it('renders a search button when collapsible and empty', () => {
		const wrapper = mountBar();
		expect(isCollapsed(wrapper)).toBe(true);
		expect(wrapper.find('input').exists()).toBe(false);
		expect(wrapper.attributes('aria-label')).toBeTruthy();
		wrapper.unmount();
	});

	it('expands into the input and focuses it on click', async () => {
		const wrapper = mountBar();
		await wrapper.trigger('click');
		await nextTick();
		await nextTick();
		expect(isCollapsed(wrapper)).toBe(false);
		const input = wrapper.find('input');
		expect(input.exists()).toBe(true);
		expect(document.activeElement).toBe(input.element);
		wrapper.unmount();
	});

	it('collapses on blur when the value is empty', async () => {
		const wrapper = mountBar();
		await wrapper.trigger('click');
		await nextTick();
		await wrapper.find('input').trigger('blur');
		expect(isCollapsed(wrapper)).toBe(true);
		wrapper.unmount();
	});

	it('stays expanded while there is a value', async () => {
		const wrapper = mountBar({
			value: 'john',
		});
		expect(isCollapsed(wrapper)).toBe(false);
		await wrapper.find('input').trigger('blur');
		expect(isCollapsed(wrapper)).toBe(false);
		wrapper.unmount();
	});

	it('clears and collapses on Escape', async () => {
		const wrapper = mountBar({
			value: 'john',
		});
		await wrapper.find('input').trigger('keyup', {
			key: 'Escape',
		});
		expect(wrapper.emitted('input')?.[0]).toEqual([
			'',
		]);
		await wrapper.setProps({
			value: '',
		});
		await nextTick();
		expect(isCollapsed(wrapper)).toBe(true);
		wrapper.unmount();
	});

	it('does not react to Escape when not collapsible (old behaviour kept)', async () => {
		const wrapper = mountBar({
			collapsible: false,
			value: 'john',
		});
		await wrapper.find('input').trigger('keyup', {
			key: 'Escape',
		});
		expect(wrapper.emitted('input')).toBeUndefined();
		wrapper.unmount();
	});

	it('is always an input when not collapsible', () => {
		const wrapper = mountBar({
			collapsible: false,
		});
		expect(wrapper.find('input').exists()).toBe(true);
		wrapper.unmount();
	});
});
