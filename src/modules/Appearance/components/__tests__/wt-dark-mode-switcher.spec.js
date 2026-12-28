import { flushPromises, shallowMount } from '@vue/test-utils';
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

	describe('css transitions while the theme changes', () => {
		const root = document.documentElement;
		let flushedWith;

		const toggle = () =>
			wrapper
				.findComponent({
					name: 'wt-switcher',
				})
				.vm.$emit('update:model-value');

		beforeEach(() => {
			flushedWith = [];
			vi.spyOn(root, 'getBoundingClientRect').mockImplementation(() => {
				flushedWith.push([
					...root.classList,
				]);
			});
		});

		afterEach(() => {
			vi.restoreAllMocks();
			vi.unstubAllGlobals();
			delete document.startViewTransition;
		});

		const expectDarkAppliedWithoutCssTransitions = () => {
			expect(flushedWith).toHaveLength(1);
			expect(flushedWith[0]).toEqual(
				expect.arrayContaining([
					'theme--dark',
					'theme--switching',
				]),
			);
			expect(root.classList.contains('theme--dark')).toBe(true);
			expect(root.classList.contains('theme--switching')).toBe(false);
		};

		it('switches theme inside a view transition when supported', async () => {
			let update;
			document.startViewTransition = vi.fn((callback) => {
				update = callback;
			});

			toggle();
			expect(document.startViewTransition).toHaveBeenCalledTimes(1);
			expect(root.classList.contains('theme--dark')).toBe(false);
			expect(root.classList.contains('theme--switching')).toBe(true);

			await update();
			expectDarkAppliedWithoutCssTransitions();
		});

		it('keeps css transitions off when an earlier view transition was skipped', async () => {
			const updates = [];
			document.startViewTransition = vi.fn((callback) => {
				updates.push(callback);
				return {
					finished: Promise.resolve(),
				};
			});

			toggle();
			toggle();
			await updates[0]();
			expect(root.classList.contains('theme--switching')).toBe(false);
			await updates[1]();

			expect(flushedWith).toHaveLength(2);
			for (const classes of flushedWith) {
				expect(classes).toContain('theme--switching');
			}
			expect(root.classList.contains('theme--switching')).toBe(false);
		});

		it('keeps css transitions off when view transitions are not supported', async () => {
			toggle();
			await flushPromises();
			expectDarkAppliedWithoutCssTransitions();
		});

		it('skips the view transition and css transitions with reduced motion', async () => {
			document.startViewTransition = vi.fn();
			vi.stubGlobal(
				'matchMedia',
				vi.fn(() => ({
					matches: true,
				})),
			);

			toggle();
			await flushPromises();
			expect(document.startViewTransition).not.toHaveBeenCalled();
			expectDarkAppliedWithoutCssTransitions();
		});
	});
});
