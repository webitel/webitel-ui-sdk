import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick, ref } from 'vue';

import eventBus from '../eventBus';
import { reloadOnStaleChunk } from '../reloadOnStaleChunk';

describe('reloadOnStaleChunk', () => {
	const reload = vi.fn();
	const originalLocation = window.location;
	let addEventListener;

	beforeEach(() => {
		Object.defineProperty(window, 'location', {
			value: {
				...originalLocation,
				reload,
			},
			writable: true,
		});
		sessionStorage.clear();
		reload.mockClear();
		addEventListener = vi.spyOn(window, 'addEventListener');
	});

	afterEach(() => {
		// each test adds its own listener; keep them from piling up
		addEventListener.mock.calls.forEach(([type, listener]) => {
			window.removeEventListener(type, listener);
		});
		vi.restoreAllMocks();
		Object.defineProperty(window, 'location', {
			value: originalLocation,
			writable: true,
		});
	});

	const firePreloadError = () => {
		const event = new Event('vite:preloadError', {
			cancelable: true,
		});
		window.dispatchEvent(event);
		return event;
	};

	it('reloads page and prevents error on stale chunk', () => {
		reloadOnStaleChunk();

		const event = firePreloadError();
		expect(reload).toHaveBeenCalledTimes(1);
		expect(event.defaultPrevented).toBe(true);
	});

	it('notifies instead of reload if page was just reloaded', () => {
		reloadOnStaleChunk();
		const emit = vi.spyOn(eventBus, '$emit');

		firePreloadError();
		const event = firePreloadError();
		expect(reload).toHaveBeenCalledTimes(1);
		expect(event.defaultPrevented).toBe(false);
		expect(emit).toHaveBeenCalledWith(
			'notification',
			expect.objectContaining({
				type: 'error',
			}),
		);
	});

	it('does not reload while offline', () => {
		reloadOnStaleChunk();
		vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

		const event = firePreloadError();
		expect(reload).not.toHaveBeenCalled();
		expect(event.defaultPrevented).toBe(false);
	});

	it('waits until canReload turns true, then reloads once', async () => {
		const isReloadable = ref(false);
		reloadOnStaleChunk({
			canReload: () => isReloadable.value,
		});

		const event = firePreloadError();
		firePreloadError();
		await nextTick();
		expect(reload).not.toHaveBeenCalled();
		expect(event.defaultPrevented).toBe(false);

		isReloadable.value = true;
		await nextTick();
		expect(reload).toHaveBeenCalledTimes(1);
	});

	it('holds a deferred reload while offline, until back online', async () => {
		const isReloadable = ref(false);
		reloadOnStaleChunk({
			canReload: () => isReloadable.value,
		});
		firePreloadError();

		vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
		isReloadable.value = true;
		await nextTick();
		expect(reload).not.toHaveBeenCalled();

		vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
		window.dispatchEvent(new Event('online'));
		expect(reload).toHaveBeenCalledTimes(1);
	});
});
