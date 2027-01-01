import { describe, expect, it } from 'vitest';

import { AccessMode } from '../../../enums';
import { resolveGrants } from '../resolveGrants';

describe('resolveGrants', () => {
	it.each([
		[
			'',
			AccessMode.Forbidden,
			null,
		],
		[
			'w',
			AccessMode.Forbidden,
			'w',
		],
		[
			'ww',
			AccessMode.Forbidden,
			'w',
		],
		[
			'',
			AccessMode.Allow,
			'w',
		],
		[
			'w',
			AccessMode.Allow,
			null,
		],
		[
			'ww',
			AccessMode.Allow,
			'ww',
		],
		[
			'',
			AccessMode.Manage,
			'ww',
		],
		[
			'w',
			AccessMode.Manage,
			'ww',
		],
		[
			'ww',
			AccessMode.Manage,
			null,
		],
	])('has %j, picks mode %i: patches %j', (rule, mode, grants) => {
		const params = {
			have: {
				rule,
			},
			ruleName: 'w',
		};

		expect(
			resolveGrants({
				...params,
				mode,
			}),
		).toBe(grants);
		expect(
			resolveGrants({
				...params,
				mode: {
					id: mode,
				},
			}),
		).toBe(grants);
	});
});
