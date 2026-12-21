import { mount, shallowMount } from '@vue/test-utils';
import { nextTick } from 'vue';

import WtInputNumber from '../wt-input-number.vue';

describe('WtInputNumber', () => {
	it('renders a component', () => {
		const wrapper = shallowMount(WtInputNumber);
		expect(wrapper.classes()).toContain('wt-input-number');
	});

	it('does not render a label when no label prop or slot is passed', () => {
		const wrapper = shallowMount(WtInputNumber);
		expect(
			wrapper
				.findComponent({
					name: 'wt-label',
				})
				.exists(),
		).toBe(false);
	});

	it('renders the label text when passed', () => {
		const wrapper = mount(WtInputNumber, {
			props: {
				label: 'Amount',
			},
		});
		expect(wrapper.find('.wt-label').text()).toBe('Amount');
	});

	it('appends an asterisk to the label when required', () => {
		const wrapper = mount(WtInputNumber, {
			props: {
				label: 'Amount',
				required: true,
			},
		});
		expect(wrapper.find('.wt-label').text()).toBe('Amount*');
	});

	it('passes disabled and modelValue down to the underlying input', () => {
		const wrapper = mount(WtInputNumber, {
			props: {
				disabled: true,
				modelValue: 42,
			},
		});
		const input = wrapper.findComponent({
			name: 'InputNumber',
		});
		expect(input.props('disabled')).toBe(true);
		expect(input.props('modelValue')).toBe(42);
	});

	it('emits update:modelValue when the underlying input changes', async () => {
		const wrapper = mount(WtInputNumber);
		const input = wrapper.findComponent({
			name: 'InputNumber',
		});
		await input.vm.$emit('update:model-value', 7);
		expect(wrapper.emitted()['update:modelValue']).toBeTruthy();
		expect(wrapper.emitted()['update:modelValue'][0]).toEqual([
			7,
		]);
	});

	it('renders prefix and suffix slots', () => {
		const wrapper = mount(WtInputNumber, {
			slots: {
				prefix: '$',
				suffix: 'USD',
			},
		});
		expect(wrapper.text()).toContain('$');
		expect(wrapper.text()).toContain('USD');
	});

	describe('overflow tooltip', () => {
		beforeAll(() => {
			// [Claude] no canvas: inputs fall back to scrollWidth, which the tests set
			vi.stubGlobal('OffscreenCanvas', undefined);
		});

		afterAll(() => {
			vi.unstubAllGlobals();
		});

		afterEach(() => {
			document.body.innerHTML = '';
		});

		const hoverInput = async (wrapper, isCut) => {
			const input = wrapper.find('input').element;
			Object.defineProperty(input, 'scrollWidth', {
				value: isCut ? 200 : 100,
				configurable: true,
			});
			Object.defineProperty(input, 'clientWidth', {
				value: 100,
				configurable: true,
			});
			// [Claude] browser order: pointerenter on the PrimeVue wrapper (measures, re-renders), then mouseenter on its input (v-tooltip)
			wrapper
				.find('.p-inputnumber')
				.element.dispatchEvent(new Event('pointerenter'));
			await nextTick();
			input.dispatchEvent(new MouseEvent('mouseenter'));
			await new Promise((resolve) => setTimeout(resolve));
			return (
				document.body.querySelector('.p-tooltip-text')?.textContent ?? null
			);
		};

		it('shows the full placeholder of an empty field while it is cut off', async () => {
			const wrapper = mount(WtInputNumber, {
				props: {
					placeholder: 'A placeholder that does not fit',
				},
				attachTo: document.body,
			});
			expect(await hoverInput(wrapper, true)).toBe(
				'A placeholder that does not fit',
			);
		});

		it('shows the value as the input formats it', async () => {
			const wrapper = mount(WtInputNumber, {
				props: {
					modelValue: 1000000,
					useGrouping: true,
				},
				attachTo: document.body,
			});
			const shown = wrapper.find('input').element.value;
			expect(shown).not.toBe('1000000');
			expect(await hoverInput(wrapper, true)).toBe(shown);
		});

		it('shows nothing while the value fits', async () => {
			const wrapper = mount(WtInputNumber, {
				props: {
					modelValue: 42,
				},
				attachTo: document.body,
			});
			expect(await hoverInput(wrapper, false)).toBeNull();
		});
	});
});
