import { describe, expect, it } from 'vitest';

import { mountWithChats } from '../../../__tests__/mountWithChats';
import ScrollToBottomBtn from '../scroll-to-bottom-btn.vue';

const badge = (unreadCount?: number) =>
	mountWithChats(ScrollToBottomBtn, {
		props: {
			unreadCount,
		},
	}).find('.scroll-to-bottom-btn__badge');

describe('ScrollToBottomBtn', () => {
	it('shows no badge without unread messages', () => {
		expect(badge().exists()).toBe(false);
		expect(badge(0).exists()).toBe(false);
	});

	it('shows the count, capped at 99+', () => {
		expect(badge(1).text()).toBe('1');
		expect(badge(99).text()).toBe('99');
		expect(badge(100).text()).toBe('99+');
	});

	it('asks to scroll on click', async () => {
		const wrapper = mountWithChats(ScrollToBottomBtn);
		await wrapper.find('.wt-button').trigger('click');
		expect(wrapper.emitted('scroll')).toHaveLength(1);
	});
});
