import { flushPromises, shallowMount } from '@vue/test-utils';
import { createStore } from 'vuex';

import AppearanceStoreModule from '../../store/AppearanceStoreModule.js';
import WtDarkModeSwitcher from '../wt-dark-mode-switcher.vue';

describe('WtDarkModeSwitcher', () => {
	let wrapper;

	beforeEach(() => {
		const store = createStore(new AppearanceStoreModule().getModule());
		localStorage.removeItem('theme');
		document.documentElement.classList.remove(
			'theme--dark',
			'theme--switching',
			'theme--fading',
		);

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

		// the test decides when the browser runs the update callback and ends the animation
		const mockViewTransitions = () => {
			const transitions = [];
			document.startViewTransition = vi.fn((update) => {
				const transition = {
					update,
					ready: Promise.resolve(),
				};
				transition.finished = new Promise((resolve) => {
					transition.finish = resolve;
				});
				transitions.push(transition);
				return transition;
			});
			return transitions;
		};

		const expectSmoothSwitchToDark = async ([transition]) => {
			expect(document.startViewTransition).toHaveBeenCalledTimes(1);
			expect(root.classList.contains('theme--dark')).toBe(false);

			await transition.update();
			expect(flushedWith).toEqual([
				expect.arrayContaining([
					'theme--dark',
					'theme--switching',
				]),
			]);
			expect(root.classList.contains('theme--switching')).toBe(true);

			transition.finish();
			await flushPromises();
			expect(root.classList.contains('theme--dark')).toBe(true);
			expect(root.classList.contains('theme--switching')).toBe(false);
		};

		it('switches theme inside a view transition when supported', async () => {
			const transitions = mockViewTransitions();
			toggle();
			await expectSmoothSwitchToDark(transitions);
		});

		it('uses the view transition with reduced motion too', async () => {
			const transitions = mockViewTransitions();
			vi.stubGlobal(
				'matchMedia',
				vi.fn(() => ({
					matches: true,
				})),
			);
			toggle();
			await expectSmoothSwitchToDark(transitions);
		});

		it('keeps css transitions off until the latest of two quick switches ends', async () => {
			const transitions = mockViewTransitions();
			toggle();
			toggle();
			const [skipped, latest] = transitions;

			await skipped.update();
			skipped.finish();
			await flushPromises();
			expect(root.classList.contains('theme--switching')).toBe(true);

			await latest.update();
			expect(flushedWith).toHaveLength(2);
			for (const classes of flushedWith) {
				expect(classes).toContain('theme--switching');
			}

			latest.finish();
			await flushPromises();
			expect(root.classList.contains('theme--switching')).toBe(false);
			expect(root.classList.contains('theme--dark')).toBe(false);
			expect(localStorage.getItem('theme')).toBe('light');
		});

		it('handles the rejection of a skipped view transition', async () => {
			const ready = Promise.reject(new Error('Transition was skipped'));
			const handleRejection = vi.spyOn(ready, 'catch');
			document.startViewTransition = vi.fn(() => ({
				ready,
				finished: Promise.resolve(),
			}));

			toggle();
			await flushPromises();
			expect(handleRejection).toHaveBeenCalledTimes(1);
		});
	});

	describe('color fade when view transitions are not supported', () => {
		const root = document.documentElement;

		const toggle = () =>
			wrapper
				.findComponent({
					name: 'wt-switcher',
				})
				.vm.$emit('update:model-value');

		beforeEach(() => {
			vi.useFakeTimers();
		});

		afterEach(() => {
			vi.runAllTimers();
			vi.useRealTimers();
		});

		it('changes the theme and removes the temporary class afterwards', () => {
			toggle();
			expect(root.classList.contains('theme--dark')).toBe(true);
			expect(root.classList.contains('theme--fading')).toBe(true);
			expect(root.classList.contains('theme--switching')).toBe(false);

			vi.advanceTimersByTime(200);
			expect(root.classList.contains('theme--fading')).toBe(true);

			vi.runAllTimers();
			expect(root.classList.contains('theme--fading')).toBe(false);
			expect(root.classList.contains('theme--dark')).toBe(true);
		});

		it('keeps the temporary class until the latest switch ends', () => {
			toggle();
			vi.advanceTimersByTime(150);
			toggle();
			expect(root.classList.contains('theme--dark')).toBe(false);

			vi.advanceTimersByTime(200);
			expect(root.classList.contains('theme--fading')).toBe(true);

			vi.runAllTimers();
			expect(root.classList.contains('theme--fading')).toBe(false);
		});
	});

	describe('initial theme', () => {
		const root = document.documentElement;

		afterEach(() => {
			delete document.startViewTransition;
		});

		it.each([
			[
				'supported',
				true,
			],
			[
				'not supported',
				false,
			],
		])('applies the cached theme without animation when view transitions are %s', (_, supported) => {
			const startViewTransition = vi.fn();
			if (supported) document.startViewTransition = startViewTransition;
			localStorage.setItem('theme', 'dark');

			shallowMount(WtDarkModeSwitcher);

			expect(root.classList.contains('theme--dark')).toBe(true);
			expect(startViewTransition).not.toHaveBeenCalled();
			expect(root.classList.contains('theme--switching')).toBe(false);
			expect(root.classList.contains('theme--fading')).toBe(false);
		});
	});
});
