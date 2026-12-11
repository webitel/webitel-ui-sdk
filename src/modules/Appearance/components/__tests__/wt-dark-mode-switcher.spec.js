import { shallowMount } from '@vue/test-utils';
import { createStore } from 'vuex';

import AppearanceStoreModule from '../../store/AppearanceStoreModule.js';
import WtDarkModeSwitcher from '../wt-dark-mode-switcher.vue';

describe('WtDarkModeSwitcher', () => {
	let wrapper;

	beforeEach(() => {
		const store = createStore(new AppearanceStoreModule().getModule());
		localStorage.removeItem('theme');
		document.documentElement.classList.remove('theme--dark');

		wrapper = shallowMount(WtDarkModeSwitcher, {
			global: {
				plugins: [
					store,
				],
			},
		});
	});

	it('should render component', () => {
		expect(wrapper.exists()).toBe(true);
	});

	it('toggles dark mode class', async () => {
		expect(
			window.document.documentElement.classList.contains('theme--dark'),
		).toBe(false);
		wrapper
			.findComponent({
				name: 'wt-switcher',
			})
			.vm.$emit('update:model-value');
		await wrapper.vm.$nextTick();
		expect(
			window.document.documentElement.classList.contains('theme--dark'),
		).toBe(true);
		expect(localStorage.getItem('theme')).toBe('dark');
	});

	it('switches theme inside a view transition when supported', async () => {
		let finish;
		const finished = new Promise((resolve) => {
			finish = resolve;
		});
		document.startViewTransition = vi.fn((update) => {
			update();
			return {
				finished,
			};
		});

		wrapper
			.findComponent({
				name: 'wt-switcher',
			})
			.vm.$emit('update:model-value');

		const root = window.document.documentElement;
		expect(document.startViewTransition).toHaveBeenCalledTimes(1);
		expect(root.classList.contains('theme--dark')).toBe(true);
		expect(root.classList.contains('theme--switching')).toBe(true);

		finish();
		await finished;
		await Promise.resolve();
		expect(root.classList.contains('theme--switching')).toBe(false);

		delete document.startViewTransition;
	});
});
