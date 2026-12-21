import { mount, shallowMount } from '@vue/test-utils';
import { nextTick } from 'vue';

import WtInputText from '../wt-input-text.vue';

describe('WtInputText', () => {
	it('renders a component', () => {
		const wrapper = shallowMount(WtInputText);
		expect(wrapper.classes()).toContain('wt-input-text');
	});

	it('does not render a label when no label prop or slot is passed', () => {
		const wrapper = shallowMount(WtInputText);
		expect(
			wrapper
				.findComponent({
					name: 'wt-label',
				})
				.exists(),
		).toBe(false);
	});

	it('renders the label text when passed', () => {
		const wrapper = mount(WtInputText, {
			props: {
				label: 'Name',
			},
		});
		expect(wrapper.find('.wt-label').text()).toBe('Name');
	});

	it('does not trim the value on input', () => {
		const wrapper = mount(WtInputText);
		const input = wrapper.findComponent({
			name: 'InputText',
		});
		input.vm.$emit('update:model-value', '  hello  ');
		expect(wrapper.emitted()['update:modelValue'][0]).toEqual([
			'  hello  ',
		]);
	});

	it('trims the value on blur by default', async () => {
		const wrapper = mount(WtInputText, {
			props: {
				modelValue: '  hello  ',
			},
		});
		const input = wrapper.findComponent({
			name: 'InputText',
		});
		await input.vm.$emit('blur', new Event('blur'));
		expect(wrapper.emitted()['update:modelValue'][0]).toEqual([
			'hello',
		]);
	});

	it('does not emit an unchanged value on blur after the parent changed it', async () => {
		const wrapper = mount(WtInputText, {
			props: {
				modelValue: '',
			},
		});
		const input = wrapper.findComponent({
			name: 'InputText',
		});
		await input.vm.$emit('update:model-value', 'abc');
		await wrapper.setProps({
			modelValue: 'abc',
		});
		await wrapper.setProps({
			modelValue: '',
		});
		await input.vm.$emit('blur', new Event('blur'));

		expect(wrapper.emitted()['update:modelValue']).toEqual([
			[
				'abc',
			],
		]);
	});

	it('does not trim the value on blur when preventTrim is true', async () => {
		const wrapper = mount(WtInputText, {
			props: {
				modelValue: '  hello  ',
				preventTrim: true,
			},
		});
		const input = wrapper.findComponent({
			name: 'InputText',
		});
		await input.vm.$emit('blur', new Event('blur'));
		expect(wrapper.emitted()['update:modelValue']).toBeFalsy();
	});

	it('emits blur when the underlying input is blurred', async () => {
		const wrapper = mount(WtInputText);
		const input = wrapper.findComponent({
			name: 'InputText',
		});
		await input.vm.$emit('blur', new Event('blur'));
		expect(wrapper.emitted().blur).toBeTruthy();
	});

	it('toggles the eye icon and masks the input when hideInputValue is true', async () => {
		const wrapper = mount(WtInputText, {
			props: {
				hideInputValue: true,
				modelValue: 'secret',
			},
		});
		const input = wrapper.find('.wt-input-text__input');
		expect(input.classes()).toContain('wt-input-text__input--masked');

		await wrapper
			.findComponent({
				name: 'wt-icon-btn',
			})
			.trigger('click');
		expect(wrapper.find('.wt-input-text__input').classes()).not.toContain(
			'wt-input-text__input--masked',
		);
	});

	it('emits focus when the underlying input is focused', async () => {
		const wrapper = mount(WtInputText);
		const input = wrapper.findComponent({
			name: 'InputText',
		});
		await input.vm.$emit('focus', new Event('focus'));
		expect(wrapper.emitted().focus).toBeTruthy();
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

		const setCut = (el, isCut) => {
			Object.defineProperty(el, 'scrollWidth', {
				value: isCut ? 200 : 100,
				configurable: true,
			});
			Object.defineProperty(el, 'clientWidth', {
				value: 100,
				configurable: true,
			});
		};

		// [Claude] dispatched by hand: wrapper.trigger() skips disabled elements
		const hoverTooltip = async (el) => {
			// [Claude] browser order: pointerenter (measures, re-renders), then mouseenter (v-tooltip)
			el.dispatchEvent(new Event('pointerenter'));
			await nextTick();
			el.dispatchEvent(new MouseEvent('mouseenter'));
			await new Promise((resolve) => setTimeout(resolve));
			return (
				document.body.querySelector('.p-tooltip-text')?.textContent ?? null
			);
		};

		const mountInput = (props) =>
			mount(WtInputText, {
				props,
				attachTo: document.body,
			});

		it('shows the full value while it is cut off', async () => {
			const input = mountInput({
				modelValue: 'A value that does not fit',
			}).find('input').element;
			setCut(input, true);
			expect(await hoverTooltip(input)).toBe('A value that does not fit');
		});

		it('shows nothing while the value fits', async () => {
			const input = mountInput({
				modelValue: 'Short',
			}).find('input').element;
			setCut(input, false);
			expect(await hoverTooltip(input)).toBeNull();
		});

		it('shows the full placeholder of an empty input while it is cut off', async () => {
			const input = mountInput({
				placeholder: 'A placeholder that does not fit',
			}).find('input').element;
			setCut(input, true);
			expect(await hoverTooltip(input)).toBe('A placeholder that does not fit');
		});

		it('still shows it on a disabled input', async () => {
			const input = mountInput({
				modelValue: 'Read-only value that does not fit',
				disabled: true,
			}).find('input').element;
			setCut(input, true);
			expect(await hoverTooltip(input)).toBe(
				'Read-only value that does not fit',
			);
		});

		it('shows it on the first hover after the value starts being cut off', async () => {
			const wrapper = mountInput({
				modelValue: 'Short',
				'onUpdate:modelValue': (value) =>
					wrapper.setProps({
						modelValue: value,
					}),
			});
			const input = wrapper.find('input');

			setCut(input.element, false);
			expect(await hoverTooltip(input.element)).toBeNull();
			input.element.dispatchEvent(new MouseEvent('mouseleave'));

			await input.setValue('A longer value that is now cut off');
			setCut(input.element, true);
			expect(await hoverTooltip(input.element)).toBe(
				'A longer value that is now cut off',
			);
		});

		it('never shows a hidden value', async () => {
			const input = mountInput({
				modelValue: 'secret-token-value',
				hideInputValue: true,
			}).find('input').element;
			setCut(input, true);
			expect(await hoverTooltip(input)).toBeNull();
		});
	});
});
