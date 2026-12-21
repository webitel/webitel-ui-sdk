import { mount, shallowMount } from '@vue/test-utils';

import { getIconFromRepository } from '../../../assets/icons';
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
	it('correctly computes icon name', () => {
		const iconName = 'jest-bucket';
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: 'bucket',
				size: 'sm',
				iconPrefix: 'jest',
			},
		});
		expect(wrapper.vm.iconSvg).toBe(iconName);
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

	it('falls back to the raw icon name when not found in the repository', () => {
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: 'totally-unknown-icon',
			},
		});
		expect(wrapper.vm.iconSvg).toBe('totally-unknown-icon');
	});

	it('keeps the own fills and gradients of a multicolor file icon', () => {
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: 'file-pdf',
			},
		});
		expect(
			wrapper.find('linearGradient[id^="file-pdf-gradient-0-"]').exists(),
		).toBe(true);
		// every shape paints itself, so the inherited --icon-color never shows
		for (const path of wrapper.findAll('path')) {
			expect(path.attributes('fill')).toBeTruthy();
		}
	});

	it('gives every copy of an icon its own gradient ids', () => {
		// useId counts per app, so both copies live in one
		const host = mount({
			components: {
				WtIcon,
			},
			template: '<wt-icon icon="file-pdf" /><wt-icon icon="file-pdf" />',
		});
		const [first, second] = host.findAllComponents(WtIcon);
		const gradientIds = (wrapper) =>
			wrapper
				.findAll('linearGradient')
				.map((gradient) => gradient.attributes('id'));

		expect(gradientIds(first)).toHaveLength(2);
		expect(gradientIds(first)).not.toEqual(gradientIds(second));
		// each copy paints with its own gradients
		for (const wrapper of [
			first,
			second,
		]) {
			const fills = wrapper
				.findAll('path')
				.map((path) => path.attributes('fill'))
				.filter((fill) => fill.startsWith('url(#'));
			expect(fills.length).toBeGreaterThan(0);
			for (const fill of fills) {
				expect(gradientIds(wrapper)).toContain(fill.slice(5, -1));
			}
		}
	});

	it('leaves an icon without ids as it is', () => {
		const wrapper = shallowMount(WtIcon, {
			props: {
				icon: 'bucket',
			},
		});
		expect(wrapper.vm.iconSvg).toBe(getIconFromRepository('bucket'));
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
