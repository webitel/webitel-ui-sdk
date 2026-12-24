import { flushPromises, mount } from '@vue/test-utils';

import WtGalleria from '../wt-galleria.vue';

const items = Array.from(
	{
		length: 13,
	},
	(_, index) => ({
		src: `https://example.test/${index}.png`,
		thumbnailSrc: `https://example.test/${index}.png`,
		title: `image ${index}`,
	}),
);

const mountGalleria = (props = {}) =>
	mount(WtGalleria, {
		props: {
			value: items,
			visible: true,
			...props,
		},
		attachTo: document.body,
	});

const strip = () =>
	document.body.querySelector<HTMLElement>('.p-galleria-thumbnail-items');

const currentThumbnail = () =>
	document.body.querySelector('.p-galleria-thumbnail-item-current img');

describe('WtGalleria', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('opens with the strip scrolled to the open image, which is the current one', async () => {
		const wrapper = mountGalleria({
			activeIndex: 8,
		});
		await flushPromises();

		// five visible, the open one in the middle: shifted by 8 - 2 items of 20%
		expect(strip()?.style.transform).toBe('translate3d(-120%, 0, 0)');
		expect(currentThumbnail()?.getAttribute('alt')).toBe('image 8');
		expect(wrapper.emitted('update:activeIndex')).toBeUndefined();
		wrapper.unmount();
	});

	it('scrolls the strip to an image picked while it is shut', async () => {
		const wrapper = mountGalleria({
			visible: false,
		});
		await flushPromises();
		await wrapper.setProps({
			activeIndex: 11,
			visible: true,
		});
		await flushPromises();

		// the last five: 13 - 5 items of 20%
		expect(strip()?.style.transform).toBe('translate3d(-160%, 0, 0)');
		expect(currentThumbnail()?.getAttribute('alt')).toBe('image 11');
		wrapper.unmount();
	});

	it('reports the image picked in the gallery through v-model:active-index', async () => {
		const wrapper = mountGalleria({
			activeIndex: 8,
		});
		await flushPromises();
		document.body
			.querySelector<HTMLButtonElement>('.p-galleria-next-button')
			?.click();
		await flushPromises();
		expect(wrapper.emitted('update:activeIndex')).toEqual([
			[
				9,
			],
		]);
		wrapper.unmount();
	});

	it('scrolls the strip to the open image again when it is shown again', async () => {
		const wrapper = mountGalleria({
			activeIndex: 8,
		});
		await flushPromises();
		const toggle = () =>
			document.body
				.querySelector<HTMLElement>('.wt-galleria__footer .wt-icon')
				?.click();

		toggle();
		await flushPromises();
		expect(strip()).toBeNull();
		toggle();
		await flushPromises();
		expect(strip()?.style.transform).toBe('translate3d(-120%, 0, 0)');
		expect(currentThumbnail()?.getAttribute('alt')).toBe('image 8');
		wrapper.unmount();
	});
});
