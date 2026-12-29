import { describe, expect, it } from 'vitest';

import { setConfig as rootSetConfig } from '../../index';
import { setConfig } from '../index';

// [Claude] an app on v2 alone gets setConfig without the root entry's v1 stylesheet
describe('the v2 entry', () => {
	it('exports the same setConfig as the root entry', () => {
		expect(setConfig).toBe(rootSetConfig);
	});
});
