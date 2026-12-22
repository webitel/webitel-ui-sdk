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

	describe('tooltip', () => {
		afterEach(() => {
			document.body.innerHTML = '';
		});

		// [Claude] browser order: pointerenter, then mouseenter (v-tooltip); dispatched by hand,
		// since wrapper.trigger() skips disabled elements and mouseenter doesn't bubble
		const hoverTooltip = async (
			pointerTarget: Element,
			input: Element = pointerTarget,
		) => {
			pointerTarget.dispatchEvent(new Event('pointerenter'));
			await nextTick();
			input.dispatchEvent(new MouseEvent('mouseenter'));
			await new Promise((resolve) => setTimeout(resolve));
			return (
				document.body.querySelector('.p-tooltip-text')?.textContent ?? null
			);
		};

		const hoverNumber = (props: Record<string, unknown>) => {
			const wrapper = mount(WtInputNumber, {
				props,
				attachTo: document.body,
			});
			const input = wrapper.find('input').element;
			return {
				shown: input.value,
				tooltip: hoverTooltip(wrapper.find('.p-inputnumber').element, input),
			};
		};

		it('shows the value as the input formats it', async () => {
			const { shown, tooltip } = hoverNumber({
				modelValue: 1000000,
				useGrouping: true,
			});
			expect(shown).not.toBe('1000000');
			expect(await tooltip).toBe(shown);
		});

		it('shows the placeholder while the value is empty', async () => {
			expect(
				await hoverNumber({
					placeholder: 'Placeholder',
				}).tooltip,
			).toBe('Placeholder');
		});
	});
});
