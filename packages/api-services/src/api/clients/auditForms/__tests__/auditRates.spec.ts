import { beforeEach, describe, expect, it, vi } from 'vitest';

const adapter = vi.hoisted(() =>
	vi.fn(async (config) => ({
		config,
		data: {},
		headers: {},
		status: 200,
		statusText: '',
	})),
);

vi.mock('axios', async (importOriginal) => {
	const original = await importOriginal<typeof import('axios')>();
	original.default.defaults.adapter = adapter;
	return original;
});

const { AuditRatesAPI } = await import('../auditRates');

describe('AuditRatesAPI', () => {
	beforeEach(() => {
		adapter.mockClear();
	});

	it.each([
		'abc',
		'1?x=',
		'../forms/5',
		'1.5',
		'0',
		'-1',
		undefined,
	])('rejects the rate id %s', async (rateId) => {
		await expect(AuditRatesAPI.get(rateId)).rejects.toThrow();
		await expect(AuditRatesAPI.delete(rateId)).rejects.toThrow();
		await expect(
			AuditRatesAPI.update({
				itemId: rateId,
				itemInstance: {},
			}),
		).rejects.toThrow();
		expect(adapter).not.toHaveBeenCalled();
	});

	it('requests a rate by a numeric id', async () => {
		await AuditRatesAPI.get('15');

		expect(adapter.mock.calls[0][0].url).toBe('/call_center/audit/rate/15');
	});

	it('sends only the create request fields', async () => {
		await AuditRatesAPI.add({
			callId: 'call-1',
			comment: 'ok',
			createdAt: '1',
		});

		expect(JSON.parse(adapter.mock.calls[0][0].data)).toEqual({
			call_id: 'call-1',
			comment: 'ok',
		});
	});

	it('sends only the update request fields', async () => {
		await AuditRatesAPI.update({
			itemId: '15',
			itemInstance: {
				callId: 'call-1',
				comment: 'ok',
			},
		});

		expect(JSON.parse(adapter.mock.calls[0][0].data)).toEqual({
			comment: 'ok',
		});
	});
});
