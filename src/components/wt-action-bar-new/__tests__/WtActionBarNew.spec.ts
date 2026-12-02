import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';

import { IconAction } from '../../../enums';
import WtBadge from '../../wt-badge/wt-badge.vue';
import WtIconAction from '../../wt-icon-action/wt-icon-action.vue';
import { provideActionBarNew } from '../actionBarNewContext';
import { getActionBarNewItemOrder } from '../useActionBarNewOrder';
import WtActionBarNew from '../wt-action-bar-new.vue';
import WtActionBarNewActions from '../wt-action-bar-new-actions.vue';
import WtActionBarNewTabs from '../wt-action-bar-new-tabs.vue';

const tabs = [
	{
		value: 'a',
		text: 'Tab A',
	},
	{
		value: 'b',
		text: 'Tab B',
	},
];

// [Claude] a tab: puts its actions into the bar with a usual template
const makeTab = (render: () => unknown) =>
	defineComponent({
		setup() {
			return () =>
				h('div', [
					h(WtActionBarNewActions, null, render),
				]);
		},
	});

// [Claude] mirrors a real page: bar and tab content are siblings under one provider
const mountPage = (children: () => unknown) =>
	mount(
		defineComponent({
			setup() {
				provideActionBarNew();
				return () => [
					h(WtActionBarNew, {
						tabs,
						current: tabs[0],
					}),
					children(),
				];
			},
		}),
		{
			attachTo: document.body,
		},
	);

const actionsBlock = (wrapper: ReturnType<typeof mount>) =>
	wrapper.find('.wt-action-bar-new__actions');

// [Claude] one id per item: wt-icon-btn also passes data-action down to its inner wt-icon
const actionsIn = (wrapper: ReturnType<typeof mount>) =>
	Array.from(actionsBlock(wrapper).element.children).map(
		(el) =>
			el.getAttribute('data-action') ??
			el.querySelector('[data-action]')?.getAttribute('data-action'),
	);

// [Claude] Teleport is deferred, MutationObserver is async
const settle = async () => {
	await nextTick();
	await flushPromises();
	await nextTick();
};

describe('WtActionBarNew', () => {
	it('renders tabs and emits change', async () => {
		const wrapper = mount(WtActionBarNewTabs, {
			props: {
				tabs,
				current: tabs[0],
			},
		});
		// [Claude] scoped: the hidden measurer renders its own copy of tabs
		const tabButtons = wrapper.findAll('.wt-action-bar-new-tabs__tabs .wt-tab');
		expect(tabButtons).toHaveLength(2);
		await tabButtons[1].trigger('click');
		expect(wrapper.emitted('change')?.[0]).toEqual([
			tabs[1],
		]);
	});

	it('renders a title and actions from the #actions slot (table usage, no tabs)', async () => {
		const onRefresh = vi.fn();
		const wrapper = mount(WtActionBarNew, {
			props: {
				title: 'Agents',
			},
			slots: {
				actions: () =>
					h(WtIconAction, {
						action: IconAction.REFRESH,
						onClick: onRefresh,
					}),
			},
		});
		expect(wrapper.find('.wt-action-bar-new__title').text()).toBe('Agents');
		expect(wrapper.find('.wt-tabs').exists()).toBe(false);
		expect(actionsIn(wrapper)).toEqual([
			IconAction.REFRESH,
		]);
		await actionsBlock(wrapper).find('[data-action]').trigger('click');
		expect(onRefresh).toHaveBeenCalledOnce();
	});

	// [Claude] no empty element before the actions: it would take a row when actions wrap
	it('renders only the actions block when there is no title and no tabs', () => {
		const wrapper = mount(WtActionBarNew);
		expect(wrapper.element.children).toHaveLength(1);
		expect(wrapper.find('.wt-action-bar-new__title').exists()).toBe(false);
	});

	// [Claude] start zone is tabs OR title: tabs win over the title
	it('renders tabs instead of the title and re-emits change', async () => {
		const wrapper = mount(WtActionBarNew, {
			props: {
				title: 'Prop title',
				tabs,
				current: tabs[0],
			},
		});
		expect(wrapper.find('.wt-action-bar-new__title').exists()).toBe(false);
		await wrapper
			.findAll('.wt-action-bar-new-tabs__tabs .wt-tab')[1]
			.trigger('click');
		expect(wrapper.emitted('change')?.[0]).toEqual([
			tabs[1],
		]);
	});

	it('shows actions teleported by a tab', async () => {
		const onAdd = vi.fn();
		const Tab = makeTab(() => [
			h(WtIconAction, {
				action: IconAction.ADD,
				onClick: onAdd,
			}),
		]);
		const wrapper = mountPage(() => h(Tab));
		await settle();

		expect(actionsIn(wrapper)).toEqual([
			IconAction.ADD,
		]);
		await actionsBlock(wrapper).find('[data-action]').trigger('click');
		expect(onAdd).toHaveBeenCalledOnce();
		wrapper.unmount();
	});

	it('removes actions when the tab unmounts (tab switch)', async () => {
		const TabA = makeTab(() =>
			h(WtIconAction, {
				action: IconAction.ADD,
			}),
		);
		const TabB = makeTab(() =>
			h(WtIconAction, {
				action: IconAction.DELETE,
			}),
		);
		const current = ref<'a' | 'b'>('a');
		const wrapper = mountPage(() =>
			current.value === 'a' ? h(TabA) : h(TabB),
		);
		await settle();
		expect(actionsIn(wrapper)).toEqual([
			IconAction.ADD,
		]);

		current.value = 'b';
		await settle();
		expect(actionsIn(wrapper)).toEqual([
			IconAction.DELETE,
		]);
		wrapper.unmount();
	});

	// [Claude] order comes from tableActionsOrder (old wt-action-bar), not from the template
	it('orders actions by CSS order, items without IconAction go first', async () => {
		const Tab = makeTab(() => [
			h(WtIconAction, {
				action: IconAction.REFRESH,
			}),
			h(WtBadge, null, () =>
				h(WtIconAction, {
					action: IconAction.FILTERS,
				}),
			),
			h(WtIconAction, {
				action: IconAction.ADD,
			}),
			h('span', {
				class: 'my-switcher',
			}),
		]);
		const wrapper = mountPage(() => h(Tab));
		await settle();

		const items = Array.from(
			actionsBlock(wrapper).element.children,
		) as HTMLElement[];
		const orderOf = (predicate: (el: HTMLElement) => boolean) =>
			items.find(predicate)?.style.order;

		expect(orderOf((el) => el.classList.contains('my-switcher'))).toBe('0');
		expect(orderOf((el) => el.dataset.action === IconAction.ADD)).toBe(
			String(getActionBarNewItemOrder(IconAction.ADD)),
		);
		expect(orderOf((el) => el.dataset.action === IconAction.REFRESH)).toBe(
			String(getActionBarNewItemOrder(IconAction.REFRESH)),
		);
		// [Claude] wrapper (wt-badge) takes the order of the action inside it
		expect(
			orderOf(
				(el) => !!el.querySelector(`[data-action="${IconAction.FILTERS}"]`),
			),
		).toBe(String(getActionBarNewItemOrder(IconAction.FILTERS)));
		wrapper.unmount();
	});

	it('renders nothing without provideActionBarNew', () => {
		const wrapper = mount(
			makeTab(() =>
				h(WtIconAction, {
					action: IconAction.ADD,
				}),
			),
		);
		expect(wrapper.find('[data-action]').exists()).toBe(false);
	});
});
