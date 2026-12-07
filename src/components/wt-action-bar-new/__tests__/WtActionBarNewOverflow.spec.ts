import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import WtContextMenu from '../../wt-context-menu/wt-context-menu.vue';
import type { TabsFit } from '../tabsFit';
import WtActionBarNewTabs from '../wt-action-bar-new-tabs.vue';

// [Claude] happy-dom has no layout, so the math is mocked; it is covered in tabsFit.spec
const mocks: {
	fit: TabsFit;
} = {
	fit: {
		visible: [
			0,
			3,
		],
		hidden: [
			1,
			2,
		],
	},
};

vi.mock('../tabsFit', () => ({
	fitTabs: () => mocks.fit,
	getTabsMinWidth: () => 148,
}));

const tabs = [
	{
		value: 'a',
		text: 'Tab A',
	},
	{
		value: 'b',
		text: 'Tab B',
	},
	{
		value: 'c',
		text: 'Tab C',
	},
	{
		value: 'd',
		text: 'Tab D',
	},
];

const mountTabs = async () => {
	const wrapper = mount(WtActionBarNewTabs, {
		props: {
			tabs,
			current: tabs[3],
		},
	});
	// [Claude] wt-popover (inside wt-context-menu) is an async global component
	await flushPromises();
	await nextTick();
	if (mocks.fit.hidden.length) {
		await vi.waitFor(() =>
			expect(wrapper.find('.wt-action-bar-new-tabs__more').exists()).toBe(true),
		);
	}
	return wrapper;
};

describe('WtActionBarNewTabs overflow', () => {
	it('renders visible tabs in layout order (active swapped to the end)', async () => {
		const wrapper = await mountTabs();
		const texts = wrapper
			.findAll('.wt-action-bar-new-tabs__tabs .wt-tab')
			.map((tab) => tab.text());
		expect(texts).toEqual([
			'Tab A',
			'Tab D',
		]);
	});

	it('renders chip «+N» with hidden tabs count and aria attributes', async () => {
		const wrapper = await mountTabs();
		const more = wrapper.find('.wt-action-bar-new-tabs__more');
		expect(more.text()).toBe('+2');
		expect(more.attributes('aria-haspopup')).toBe('menu');
		expect(more.attributes('aria-label')).toContain('2');
	});

	it('passes hidden tabs (text only) to the context menu in tabs order', async () => {
		const wrapper = await mountTabs();
		const options = wrapper.findComponent(WtContextMenu).props('options');
		expect(options.map((option: { text: string }) => option.text)).toEqual([
			'Tab B',
			'Tab C',
		]);
	});

	// [Claude] stage 3 is CSS: below this min-width the bar's flex-wrap moves actions to the next row
	it('sets its minimum width (active tab + chip) as min-width', async () => {
		const wrapper = await mountTabs();
		expect(wrapper.attributes('style')).toContain('min-width: 148px');
	});

	it('emits change when a hidden tab is picked from the menu', async () => {
		const wrapper = await mountTabs();
		const menu = wrapper.findComponent(WtContextMenu);
		menu.vm.$emit('click', {
			option: menu.props('options')[1],
			index: 1,
		});
		expect(wrapper.emitted('change')?.[0]).toEqual([
			tabs[2],
		]);
	});
});

describe('WtActionBarNewTabs without overflow', () => {
	it('hides the chip when nothing is hidden', async () => {
		mocks.fit = {
			visible: [
				0,
				1,
				2,
				3,
			],
			hidden: [],
		};
		const wrapper = await mountTabs();
		expect(wrapper.find('.wt-action-bar-new-tabs__more').exists()).toBe(false);
	});
});
