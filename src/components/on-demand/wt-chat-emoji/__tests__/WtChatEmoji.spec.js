import { flushPromises, shallowMount } from '@vue/test-utils';

import { PopupAlign } from '../../../../enums';
import WtChatEmoji from '../wt-chat-emoji.vue';

// the real picker opens an IndexedDB, which the test DOM does not have
vi.mock('emoji-picker-element/picker', () => ({}));

const mountEmoji = (props = {}) =>
	shallowMount(WtChatEmoji, {
		props,
		global: {
			stubs: {
				teleport: false,
			},
		},
	});

describe('WtChatEmoji', () => {
	it('draws an outlined button by default', () => {
		const wrapper = mountEmoji();
		expect(
			wrapper
				.findComponent({
					name: 'WtButton',
				})
				.props('variant'),
		).toBe('outlined');
	});

	it('draws the requested variant', () => {
		const wrapper = mountEmoji({
			variant: 'text',
		});
		expect(
			wrapper
				.findComponent({
					name: 'WtButton',
				})
				.props('variant'),
		).toBe('text');
	});

	it('draws a filled button as active whatever the variant', () => {
		const wrapper = mountEmoji({
			variant: 'text',
			filled: true,
		});
		expect(
			wrapper
				.findComponent({
					name: 'WtButton',
				})
				.props('variant'),
		).toBe('active');
	});

	describe('popup position', () => {
		const openPopup = async (props) => {
			const wrapper = mountEmoji(props);
			const container = document.createElement('div');
			// the test DOM has no layout, so it does not define offsetParent
			Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
				configurable: true,
				get: () => container,
			});
			vi.spyOn(container, 'getBoundingClientRect').mockReturnValue({
				left: 100,
			});
			vi.spyOn(wrapper.element, 'getBoundingClientRect').mockReturnValue({
				left: 140,
			});
			wrapper
				.findComponent({
					name: 'WtButton',
				})
				.vm.$emit('click');
			await flushPromises();
			return wrapper.find('.wt-chat-emoji__wrapper');
		};

		afterEach(() => {
			delete HTMLElement.prototype.offsetParent;
		});

		it('is left to the styles by default', async () => {
			const popup = await openPopup();
			expect(popup.element.style.left).toBe('');
		});

		it('is the left edge of the button when aligned left', async () => {
			const popup = await openPopup({
				popupAlign: PopupAlign.LEFT,
			});
			expect(popup.element.style.left).toBe('40px');
		});
	});
});
