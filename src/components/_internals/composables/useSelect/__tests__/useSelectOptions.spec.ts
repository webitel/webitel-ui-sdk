import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

import { useSelectOptions } from '../useSelectOptions';

vi.mock('vue-i18n', () => ({
	useI18n: () => ({
		t: (key: string) => `t:${key}`,
	}),
}));

const { getOptionLabel } = useSelectOptions({
	selected: ref(null),
	options: ref([]),
	optionLabel: ref(undefined),
	optionValue: ref(undefined),
	dataKey: ref('id'),
	allowCustomValues: ref(false),
	searchMethod: ref(undefined),
	strictApiOptions: ref(false),
} as unknown as Parameters<typeof useSelectOptions>[0]);

describe('getOptionLabel', () => {
	it.each([
		[
			'an object without a name',
			{
				value: '<img src="x">',
				escape: false,
			},
			'',
		],
		[
			'a name that is an object',
			{
				name: {
					value: 'x',
					escape: false,
				},
			},
			'',
		],
		[
			'a locale that is not a string',
			{
				locale: {},
				name: 'n',
			},
			'n',
		],
		[
			'a locale key',
			{
				locale: 'a.b',
			},
			't:a.b',
		],
		[
			'a number',
			5,
			'5',
		],
	])('returns a string for %s', (_, option, expected) => {
		expect(getOptionLabel(option as never)).toBe(expected);
	});
});
