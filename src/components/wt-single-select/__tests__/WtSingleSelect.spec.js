import { mount, shallowMount } from '@vue/test-utils';
import { nextTick } from 'vue';

import WtSingleSelect from '../wt-single-select.vue';

global.ResizeObserver = vi.fn().mockImplementation(() => ({
	observe: vi.fn(),
	unobserve: vi.fn(),
	disconnect: vi.fn(),
}));

describe('WtSingleSelect', () => {
	it('renders a component', () => {
		const wrapper = shallowMount(WtSingleSelect);
		expect(wrapper.classes()).toContain('wt-single-select');
	});

	it('does not render a label when no label prop or slot is passed', () => {
		const wrapper = shallowMount(WtSingleSelect);
		expect(
			wrapper
				.findComponent({
					name: 'wt-label',
				})
				.exists(),
		).toBe(false);
	});

	it('renders the label text when passed', () => {
		const wrapper = mount(WtSingleSelect, {
			props: {
				label: 'Choose one',
			},
		});
		expect(wrapper.find('.wt-select__label').text()).toBe('Choose one');
	});

	it('appends an asterisk to the label when required', () => {
		const wrapper = mount(WtSingleSelect, {
			props: {
				label: 'Choose one',
				required: true,
			},
		});
		expect(wrapper.find('.wt-select__label').text()).toBe('Choose one*');
	});

	it('applies the has-value modifier class once a value is selected', () => {
		const wrapper = shallowMount(WtSingleSelect, {
			props: {
				modelValue: 'a',
			},
		});
		expect(wrapper.classes()).toContain('wt-single-select--has-value');
	});

	it('does not apply the has-value modifier class without a value', () => {
		const wrapper = shallowMount(WtSingleSelect);
		expect(wrapper.classes()).not.toContain('wt-single-select--has-value');
	});

	it('normalizes an empty object model to an empty string', () => {
		const wrapper = mount(WtSingleSelect, {
			props: {
				modelValue: {},
			},
		});
		expect(wrapper.classes()).not.toContain('wt-single-select--has-value');
	});

	it('passes disabled and options down to the underlying select', () => {
		const options = [
			{
				label: 'One',
				value: 1,
			},
			{
				label: 'Two',
				value: 2,
			},
		];
		const wrapper = shallowMount(WtSingleSelect, {
			props: {
				disabled: true,
				options,
			},
		});
		const select = wrapper.findComponent({
			name: 'Select',
		});
		expect(select.attributes('disabled')).toBe('true');
	});

	it('maps size prop to the PrimeVue size scale', () => {
		const wrapper = shallowMount(WtSingleSelect, {
			props: {
				size: 'sm',
			},
		});
		expect(
			wrapper
				.findComponent({
					name: 'Select',
				})
				.attributes('size'),
		).toBe('small');
	});

	it('emits hide when the dropdown hides', async () => {
		const wrapper = shallowMount(WtSingleSelect);
		await wrapper
			.findComponent({
				name: 'Select',
			})
			.vm.$emit('hide');
		expect(wrapper.emitted().hide).toBeTruthy();
	});

	it('emits the filter text on search and on Enter', async () => {
		const wrapper = mount(WtSingleSelect, {
			global: {
				stubs: {
					Select: {
						name: 'Select',
						template: '<div><slot name="header" /></div>',
					},
				},
			},
		});
		const filter = wrapper.findComponent({
			name: 'wt-input-text',
		});
		await filter.vm.$emit('update:model-value', 'custom-file.mp3');
		expect(wrapper.emitted('search-change')?.at(-1)).toEqual([
			'custom-file.mp3',
		]);

		await filter.trigger('keydown.enter');
		expect(wrapper.emitted('search-enter')?.at(-1)).toEqual([
			'custom-file.mp3',
		]);
	});

	it('drops a pending lookup when the dropdown closes after a custom value', async () => {
		vi.useFakeTimers();
		const searchMethod = vi.fn().mockResolvedValue({
			items: [
				{
					id: '1',
					name: 'file.mp3',
				},
			],
			next: false,
		});
		const wrapper = mount(WtSingleSelect, {
			props: {
				searchMethod,
			},
			global: {
				stubs: {
					Select: {
						name: 'Select',
						template: '<div><slot name="header" /></div>',
						methods: {
							hide() {
								this.$emit('hide');
							},
						},
					},
				},
			},
		});

		const filter = wrapper.findComponent({
			name: 'wt-input-text',
		});
		await filter.vm.$emit('update:model-value', 'custom-file.mp3');
		await filter.trigger('keydown.enter');
		await vi.advanceTimersByTimeAsync(1000);

		const searches = searchMethod.mock.calls.map((call) => call[0].search);
		expect(searches).not.toContain('custom-file.mp3');
		expect(searches.at(-1)).toBe('');

		vi.useRealTimers();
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

		const mountSelect = (props) =>
			mount(WtSingleSelect, {
				props,
				attachTo: document.body,
			});

		it('shows the full selected label while the select cuts it off', async () => {
			const wrapper = mountSelect({
				options: [
					{
						label: 'An option label that does not fit',
					},
				],
				modelValue: {
					label: 'An option label that does not fit',
				},
			});
			setCut(wrapper.find('.p-select-label').element, true);
			expect(
				await hoverTooltip(wrapper.find('.wt-single-select__value').element),
			).toBe('An option label that does not fit');
		});

		it('shows nothing while the selected label fits', async () => {
			const wrapper = mountSelect({
				options: [
					{
						label: 'Short',
					},
				],
				modelValue: {
					label: 'Short',
				},
			});
			setCut(wrapper.find('.p-select-label').element, false);
			expect(
				await hoverTooltip(wrapper.find('.wt-single-select__value').element),
			).toBeNull();
		});

		it('shows the full placeholder while nothing is selected and it is cut off', async () => {
			const wrapper = mountSelect({
				placeholder: 'A placeholder that does not fit',
			});
			setCut(wrapper.find('.p-select-label').element, true);
			expect(
				await hoverTooltip(
					wrapper.find('.wt-single-select__placeholder').element,
				),
			).toBe('A placeholder that does not fit');
		});
	});
});
