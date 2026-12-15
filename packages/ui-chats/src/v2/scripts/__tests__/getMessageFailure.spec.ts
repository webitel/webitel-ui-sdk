import { describe, expect, it } from 'vitest';

import { getMessageFailure } from '../getMessageFailure';
import { message, operator } from './fixtures';

const failed = (failure?: unknown) => ({
	...message({
		sender: operator,
		status: 'failed',
	}),
	failure,
});

describe('getMessageFailure', () => {
	it('reads the code and the channel’s words', () => {
		expect(
			getMessageFailure(
				failed({
					code: 'file_too_large',
					message: 'Request Entity Too Large',
				}),
			),
		).toEqual({
			code: 'file_too_large',
			message: 'Request Entity Too Large',
		});
	});

	it('reads a missing failure as send_failed', () => {
		expect(getMessageFailure(failed())).toEqual({
			code: 'send_failed',
			message: undefined,
		});
	});

	it('reads a code it does not know as send_failed, keeping the words', () => {
		expect(
			getMessageFailure(
				failed({
					code: 'quota_exceeded',
					message: 'Too many requests',
				}),
			),
		).toEqual({
			code: 'send_failed',
			message: 'Too many requests',
		});
	});

	it('drops empty words', () => {
		expect(
			getMessageFailure(
				failed({
					code: 'channel_unavailable',
					message: '',
				}),
			).message,
		).toBeUndefined();
	});
});
