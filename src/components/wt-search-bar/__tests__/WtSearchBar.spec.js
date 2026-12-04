import { mount, shallowMount } from '@vue/test-utils';
import { ref } from 'vue';

import { useValidation } from '../../../mixins/validationMixin/useValidation';
import WtSearchBar from '../wt-search-bar.vue';

vi.mock('../../../mixins/validationMixin/useValidation');
useValidation.mockImplementation(() => ({
	isValidation: ref(false),
	invalid: ref(false),
	validationText: ref(''),
}));

describe('WtSearchBar', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('renders a component', () => {
		const wrapper = shallowMount(WtSearchBar, {
			stubs: {
				WtIcon: true,
				WtIconBtn: true,
			},
		});
		expect(wrapper.classes('wt-search-bar')).toBe(true);
	});

	it('emits input immediately and search after the debounce delay', () => {
		const wrapper = shallowMount(WtSearchBar, {
			stubs: {
				WtIcon: true,
				WtIconBtn: true,
			},
		});
		const input = wrapper.findComponent({
			name: 'wt-input-text',
		});
		input.vm.$emit('update:model-value', 'val');

		expect(wrapper.emitted().input[0]).toEqual([
			'val',
		]);
		expect(wrapper.emitted().search).toBeFalsy();

		vi.advanceTimersByTime(1000);
		expect(wrapper.emitted().search[0]).toEqual([
			'val',
		]);
	});

	it('does not render the suffix controls without a value, hint or searchMode', () => {
		const wrapper = shallowMount(WtSearchBar, {
			stubs: {
				WtIcon: true,
				WtIconBtn: true,
			},
		});
		expect(wrapper.find('.wt-search-bar__icon-controls').exists()).toBe(false);
	});

	it('renders a reset button that clears the value when a value is present', async () => {
		const wrapper = mount(WtSearchBar, {
			props: {
				value: 'something',
			},
		});
		const resetBtn = wrapper.find('.wt-search-bar__reset-icon-btn');
		expect(resetBtn.exists()).toBe(true);

		await resetBtn.trigger('click');
		expect(wrapper.emitted().input.at(-1)).toEqual([
			'',
		]);
	});

	it('emits search at once on Enter keyup', async () => {
		const wrapper = mount(WtSearchBar, {
			props: {
				value: 'enter-value',
			},
		});
		const nativeInput = wrapper.find('input');
		nativeInput.element.value = 'enter-value';
		await nativeInput.trigger('keyup', {
			key: 'Enter',
		});

		expect(wrapper.emitted().search).toEqual([
			[
				'enter-value',
			],
		]);
	});

	it('replaces the pending debounced search with the one on Enter', async () => {
		const wrapper = mount(WtSearchBar);
		const nativeInput = wrapper.find('input');
		await nativeInput.setValue('abc');
		await nativeInput.trigger('keyup', {
			key: 'Enter',
		});
		vi.advanceTimersByTime(1000);

		expect(wrapper.emitted().search).toEqual([
			[
				'abc',
			],
		]);
	});

	it('clears the value and emits an empty search at once on Escape keyup', async () => {
		const wrapper = mount(WtSearchBar);
		const nativeInput = wrapper.find('input');
		await nativeInput.setValue('abc');
		await nativeInput.trigger('keyup', {
			key: 'Escape',
		});

		expect(wrapper.emitted().input.at(-1)).toEqual([
			'',
		]);
		expect(wrapper.emitted().search).toEqual([
			[
				'',
			],
		]);

		vi.advanceTimersByTime(1000);
		expect(wrapper.emitted().search).toHaveLength(1);
	});

	it('does not clear on Escape keyup when a parent handled the Escape keydown', async () => {
		const wrapper = mount(WtSearchBar, {
			props: {
				value: 'abc',
			},
		});
		wrapper.element.parentElement.addEventListener('keydown', (event) =>
			event.preventDefault(),
		);
		const nativeInput = wrapper.find('input');
		await nativeInput.trigger('keydown', {
			key: 'Escape',
		});
		await nativeInput.trigger('keyup', {
			key: 'Escape',
		});
		vi.advanceTimersByTime(1000);

		expect(wrapper.emitted().input).toBeFalsy();
		expect(wrapper.emitted().search).toBeFalsy();
	});

	it('ignores Enter and Escape keyup on the suffix buttons', async () => {
		const wrapper = mount(WtSearchBar, {
			props: {
				value: 'abc',
			},
		});
		const resetBtn = wrapper.find('.wt-search-bar__reset-icon-btn');
		await resetBtn.trigger('keyup', {
			key: 'Enter',
		});
		await resetBtn.trigger('keyup', {
			key: 'Escape',
		});
		vi.advanceTimersByTime(1000);

		expect(wrapper.emitted().input).toBeFalsy();
		expect(wrapper.emitted().search).toBeFalsy();
	});

	it('emits an empty search at once on the reset button', async () => {
		const wrapper = mount(WtSearchBar, {
			props: {
				value: 'something',
			},
		});
		await wrapper.find('.wt-search-bar__reset-icon-btn').trigger('click');

		expect(wrapper.emitted().search).toEqual([
			[
				'',
			],
		]);
		expect(wrapper.emitted().reset).toBeTruthy();
	});

	it('clears the value and emits an empty search at once on clear()', () => {
		const wrapper = mount(WtSearchBar, {
			props: {
				value: 'something',
			},
		});
		wrapper.vm.clear();

		expect(wrapper.emitted().input).toEqual([
			[
				'',
			],
		]);
		expect(wrapper.emitted().search).toEqual([
			[
				'',
			],
		]);
	});

	it('emits focus when the underlying input is focused', async () => {
		const wrapper = mount(WtSearchBar);
		await wrapper.find('input').trigger('focus');
		expect(wrapper.emitted().focus).toBeTruthy();
	});
});
