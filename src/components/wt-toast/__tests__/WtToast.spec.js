import { shallowMount } from '@vue/test-utils';

import WtToast from '../wt-toast.vue';

describe('WtToast', () => {
	it('renders a component', () => {
		const wrapper = shallowMount(WtToast);
		expect(wrapper.exists()).toBe(true);
	});

	it('forwards attributes to the underlying PToast', () => {
		const wrapper = shallowMount(WtToast, {
			attrs: {
				position: 'bottom-right',
			},
		});
		expect(wrapper.attributes('position')).toBe('bottom-right');
	});

	it('passes message clicks from PToast on as message-click', () => {
		const wrapper = shallowMount(WtToast);
		const event = {
			originalEvent: new Event('click'),
			message: {
				id: 1,
			},
		};

		// the stub keeps the raw vnode prop, the way it is handed to PToast
		wrapper
			.findComponent({
				name: 'Toast',
			})
			.vm.$.vnode.props['on-click'](event);

		expect(wrapper.emitted('message-click')).toEqual([
			[
				event,
			],
		]);
	});
});
