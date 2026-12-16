import { flushPromises, mount } from '@vue/test-utils';

import WtPopoverNew from '../wt-popover-new.vue';

const mountPopover = (props = {}) =>
	mount(WtPopoverNew, {
		attachTo: document.body,
		props,
		attrs: {
			class: 'custom-panel',
		},
		slots: {
			activator: `<template #activator="{ toggle }"><button class="opener" @click="toggle">open</button></template>`,
			default: 'Popover content',
		},
	});

describe('WtPopoverNew', () => {
	it('renders the activator and keeps the panel closed', async () => {
		const wrapper = mountPopover();
		await flushPromises();

		expect(wrapper.find('.opener').exists()).toBe(true);
		expect(document.body.textContent).not.toContain('Popover content');

		wrapper.unmount();
	});

	it('opens the panel on the activator click, with the passed class on it', async () => {
		const wrapper = mountPopover();
		await flushPromises();

		await wrapper.find('.opener').trigger('click');
		await flushPromises();

		const panel = document.body.querySelector('.wt-popover-new__panel');
		expect(panel.textContent).toContain('Popover content');
		expect(panel.classList).toContain('custom-panel');
		expect(wrapper.classes()).not.toContain('custom-panel');

		wrapper.unmount();
	});

	it('does not open when disabled', async () => {
		const wrapper = mountPopover({
			disabled: true,
		});
		await flushPromises();

		await wrapper.find('.opener').trigger('click');
		await flushPromises();

		expect(document.body.textContent).not.toContain('Popover content');

		wrapper.unmount();
	});
});
