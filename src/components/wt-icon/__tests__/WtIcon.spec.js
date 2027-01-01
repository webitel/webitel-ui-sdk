import { shallowMount } from '@vue/test-utils';

import { iconsRepository } from '../../../assets/icons';
import WtIcon from '../wt-icon.vue';

describe('WtIcon', () => {
	it('renders a component', () => {
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: 'icon-name',
			},
		});
		expect(wrapper.classes('wt-icon')).toBe(true);
	});
	it('looks the icon up with its prefix', () => {
		iconsRepository.set('jest-bucket', '<svg></svg>');
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: 'bucket',
				size: 'sm',
				iconPrefix: 'jest',
			},
		});
		expect(wrapper.vm.iconSvg).toBe('<svg></svg>');
		iconsRepository.delete('jest-bucket');
	});

	it('applies size and color classes', () => {
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: 'bucket',
				size: 'sm',
				color: 'error',
			},
		});

		expect(wrapper.classes()).toEqual(
			expect.arrayContaining([
				'wt-icon--size-sm',
				'wt-icon--color-error',
			]),
		);
	});

	it('applies the disabled class when disabled', () => {
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: 'bucket',
				disabled: true,
			},
		});
		expect(wrapper.classes()).toContain('wt-icon--disabled');
	});

	it('renders nothing for a name that is not in the repository', () => {
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: '<img src="x">',
			},
		});
		expect(wrapper.find('img').exists()).toBe(false);
		expect(wrapper.element.innerHTML).toBe('');
	});

	it('emits click when clicked', async () => {
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: 'bucket',
			},
		});
		await wrapper.trigger('click');
		expect(wrapper.emitted().click).toBeTruthy();
	});
});
