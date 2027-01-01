import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

const hover = async (value: unknown) => {
	const wrapper = mount(
		{
			template: '<span v-tooltip="value">target</span>',
			data: () => ({
				value,
			}),
		},
		{
			attachTo: document.body,
		},
	);
	await wrapper.trigger('mouseenter');
	vi.runAllTimers();
	await nextTick();
	return wrapper;
};

describe('tooltip directive', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		vi.useRealTimers();
	});

	it('shows markup from an object value as text', async () => {
		vi.useFakeTimers();
		await hover({
			value: '<img src="x">',
			escape: false,
		});

		const text = document.querySelector('.p-tooltip-text');
		expect(text?.textContent).toBe('<img src="x">');
		expect(text?.querySelector('img')).toBeNull();
	});

	it('shows a string value', async () => {
		vi.useFakeTimers();
		await hover('plain');

		expect(document.querySelector('.p-tooltip-text')?.textContent).toBe(
			'plain',
		);
	});
});
