import { AxiosError, CanceledError } from 'axios';
import { describe, expect, it, vi } from 'vitest';

import { applyTransform } from '../applyTransform';

// [Claude] https://webitel.atlassian.net/browse/WTEL-11161
describe('applyTransform', () => {
	it('runs the transformers in order', () => {
		expect(
			applyTransform(1, [
				(value: number) => value + 1,
				(value: number) => value * 10,
			]),
		).toBe(20);
	});

	it('skips the transformers for a cancelled request', () => {
		const error = new CanceledError();
		const transformer = vi.fn();

		expect(
			applyTransform(error, [
				transformer,
			]),
		).toBe(error);
		expect(transformer).not.toHaveBeenCalled();
	});

	it('still runs the transformers for any other error', () => {
		const error = new AxiosError('Request failed', 'ERR_BAD_REQUEST');
		const transformer = vi.fn((value) => value);

		applyTransform(error, [
			transformer,
		]);

		expect(transformer).toHaveBeenCalledWith(error);
	});
});
