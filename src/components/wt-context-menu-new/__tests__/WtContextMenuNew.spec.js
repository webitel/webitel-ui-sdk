import { flushPromises, mount } from '@vue/test-utils';

import WtContextMenuNew from '../wt-context-menu-new.vue';

const OPTIONS = [
	{
		text: 'Option 1',
	},
	{
		text: 'Option 2',
		disabled: true,
	},
];

const mountOpen = async (props = {}) => {
	const wrapper = mount(WtContextMenuNew, {
		attachTo: document.body,
		// PrimeVue emits show/hide from transition hooks, which the default stub skips
		global: {
			stubs: {
				transition: false,
			},
		},
		props: {
			options: OPTIONS,
			...props,
		},
		slots: {
			activator: `<template #activator="{ toggle }"><button class="opener" @click="toggle">open</button></template>`,
		},
	});
	await flushPromises();
	await wrapper.find('.opener').trigger('click');
	await flushPromises();
	return wrapper;
};

const findOptions = () =>
	document.body.querySelectorAll('.wt-context-menu-new__option');

describe('WtContextMenuNew', () => {
	it('renders an option for each entry once opened', async () => {
		const wrapper = await mountOpen();

		const options = findOptions();
		expect(options).toHaveLength(2);
		expect(options[0].textContent.trim()).toBe('Option 1');
		expect(options[1].textContent.trim()).toBe('Option 2');

		wrapper.unmount();
	});

	it('emits the picked option and closes', async () => {
		const wrapper = await mountOpen();

		findOptions()[0].click();
		await flushPromises();

		expect(wrapper.emitted('click')[0][0]).toEqual({
			option: OPTIONS[0],
			index: 0,
		});
		// the panel's leave transition outlives the test, so check the event
		expect(wrapper.emitted('hide')).toHaveLength(1);

		wrapper.unmount();
	});

	it('keeps an unavailable action in the menu as a disabled option', async () => {
		const wrapper = await mountOpen();

		const disabledOption = findOptions()[1];
		expect(disabledOption.disabled).toBe(true);
		expect(disabledOption.classList).toContain(
			'wt-context-menu-new__option--disabled',
		);

		disabledOption.click();
		await flushPromises();
		expect(wrapper.emitted('click')).toBeUndefined();

		wrapper.unmount();
	});

	it('shows the same icon before every option', async () => {
		const wrapper = await mountOpen({
			icon: 'call--filled',
		});

		findOptions().forEach((option) => {
			expect(option.querySelector('.wt-icon')).not.toBeNull();
		});

		wrapper.unmount();
	});

	it('lets the caller replace only what comes before the text, which it draws itself', async () => {
		const wrapper = mount(WtContextMenuNew, {
			attachTo: document.body,
			global: {
				stubs: {
					transition: false,
				},
			},
			props: {
				options: [
					{
						text: 'a.very.long.address@example.com',
						badge: 'B',
					},
				],
			},
			slots: {
				activator: `<template #activator="{ toggle }"><button class="opener" @click="toggle">open</button></template>`,
				'option-prefix': `<template #option-prefix="{ badge }"><i class="custom-prefix">{{ badge }}</i></template>`,
			},
		});
		await flushPromises();
		await wrapper.find('.opener').trigger('click');
		await flushPromises();

		const [option] = findOptions();
		expect(option.querySelector('.custom-prefix').textContent).toBe('B');
		expect(
			option.querySelector('.wt-context-menu-new__option-text').textContent,
		).toBe('a.very.long.address@example.com');

		wrapper.unmount();
	});

	it('keeps a passed class on its own root, not on the menu panel', async () => {
		const wrapper = mount(WtContextMenuNew, {
			props: {
				options: OPTIONS,
			},
			attrs: {
				class: 'custom-menu',
			},
		});

		expect(wrapper.classes()).toEqual([
			'wt-context-menu-new',
			'custom-menu',
		]);

		wrapper.unmount();
	});

	it('emits show when it opens', async () => {
		const wrapper = await mountOpen();

		expect(wrapper.emitted('show')).toHaveLength(1);

		wrapper.unmount();
	});

	it('does not open when disabled', async () => {
		const wrapper = await mountOpen({
			disabled: true,
		});

		expect(findOptions()).toHaveLength(0);

		wrapper.unmount();
	});
});
