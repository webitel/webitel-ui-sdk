import { vi } from 'vitest';

/**
 * [Claude] happy-dom has no layout: gives every element the scroll metrics of
 * one scroll container, clamping scrollTop as a browser does. Installed on the
 * prototype, so it holds from mount on (useScroll reads them at mount; its own
 * scroll listener never attaches here — ui-chats resolves a second vue copy).
 * `scrollTo` moves and dispatches the scroll event on `el`; `layout` changes
 * the metrics (content grew, the viewport shrank) without one. Undo with
 * `vi.restoreAllMocks()`.
 */
export const mockScrollMetrics = (initial: {
	scrollHeight: number;
	clientHeight: number;
	scrollTop?: number;
}) => {
	const metrics = {
		scrollTop: 0,
		...initial,
	};
	const clamp = (top: number) =>
		Math.max(0, Math.min(top, metrics.scrollHeight - metrics.clientHeight));
	const proto = HTMLElement.prototype;
	vi.spyOn(proto, 'scrollHeight', 'get').mockImplementation(
		() => metrics.scrollHeight,
	);
	vi.spyOn(proto, 'clientHeight', 'get').mockImplementation(
		() => metrics.clientHeight,
	);
	vi.spyOn(proto, 'scrollTop', 'get').mockImplementation(
		() => metrics.scrollTop,
	);
	vi.spyOn(proto, 'scrollTop', 'set').mockImplementation((top: number) => {
		metrics.scrollTop = clamp(top);
	});
	vi.spyOn(proto, 'scrollTo').mockImplementation(((
		options?: ScrollToOptions,
	) => {
		metrics.scrollTop = clamp(options?.top ?? 0);
	}) as typeof proto.scrollTo);

	return {
		metrics,
		scrollTo: (el: Element, top: number) => {
			metrics.scrollTop = clamp(top);
			el.dispatchEvent(new Event('scroll'));
		},
		layout: (changes: Partial<typeof metrics>) => {
			Object.assign(metrics, changes);
			metrics.scrollTop = clamp(metrics.scrollTop);
		},
	};
};
