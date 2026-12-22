import { WtObject } from '@webitel/ui-sdk/enums';
import { describe, expect, it } from 'vitest';

import { createContactGroupFilterConfig } from '../../modules/filterConfig/components/contact-group';
import { canLoadPreviewRecords } from '../canLoadPreviewRecords';

describe('canLoadPreviewRecords', () => {
	it('follows Read access for a config that searches through a method', () => {
		const config = createContactGroupFilterConfig();

		expect(canLoadPreviewRecords(config, () => false)).toBe(false);
		expect(
			canLoadPreviewRecords(
				config,
				(object) => object === WtObject.ContactGroup,
			),
		).toBe(true);
	});

	it('stays closed for a search without an access object', () => {
		const config = {
			name: 'custom',
			searchRecords: async () => ({
				items: [],
			}),
		};

		expect(canLoadPreviewRecords(config as never, () => true)).toBe(false);
	});

	it('is open for a config with no search', () => {
		expect(
			canLoadPreviewRecords(
				{
					name: 'static',
				} as never,
				undefined,
			),
		).toBe(true);
	});
});
