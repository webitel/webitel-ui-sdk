import { flushPromises, shallowMount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createFiltersManager } from '../../../../filters/classes/FiltersManager';
import {
	addPreset,
	getPresetList,
	updatePreset,
} from '../../../api/PresetQuery';
import OverwritePresetPopup from '../overwrite-preset-popup.vue';
import SavePresetAction from '../save-preset-action.vue';
import SavePresetPopup from '../save-preset-popup.vue';

vi.mock('../../../api/PresetQuery', () => ({
	addPreset: vi.fn(),
	getPresetList: vi.fn(),
	updatePreset: vi.fn(),
	default: {},
}));

describe('save preset overwrite', () => {
	beforeEach(() => {
		vi.mocked(addPreset).mockRejectedValue({
			status: 409,
		});
		vi.mocked(getPresetList).mockResolvedValue({
			items: [
				{
					id: 1,
					name: 'Open cases',
				},
				{
					id: 2,
					name: 'Open',
				},
			],
		} as never);
	});

	it('updates the preset with the same name, not the first match', async () => {
		const wrapper = shallowMount(SavePresetAction, {
			props: {
				namespace: 'cases',
				filtersManager: createFiltersManager(),
			},
			global: {
				config: {
					errorHandler: () => {},
				},
			},
		});
		(
			wrapper.vm as unknown as {
				open: () => void;
			}
		).open();
		await flushPromises();

		wrapper.findComponent(SavePresetPopup).vm.$emit('submit', {
			name: 'Open',
		});
		await flushPromises();
		wrapper.findComponent(OverwritePresetPopup).vm.$emit('confirm', {
			onCompleted: () => {},
		});
		await flushPromises();

		expect(updatePreset).toHaveBeenCalledWith(
			expect.objectContaining({
				id: 2,
			}),
		);
	});
});
