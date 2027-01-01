<template>
  <div class="save-preset-action">
    <slot
      name="activator"
      :open="() => (showSaveForm = true)"
      :disabled="disableAction"
    >
      <wt-icon-action
        :action="IconAction.SAVE_PRESET"
        :disabled="disableAction"
        @click="showSaveForm = true"
      />
    </slot>

    <save-preset-popup
      v-if="
        showSaveForm /* v-if is used to re-mount component on each open/close so that each time component data re-inits*/
      "
      v-show="
        !presetToOverwriteWith /* on 'overwrite preset' popup hide this popup, but don't reset it*/
      "
      :shown="true /* coz visibility is controlled by v-if*/"
      :filters-manager="localFiltersManager"
      :filter-configs="props.filterConfigs"
      :namespace="namespace"
      @submit="handlePresetSubmit"
      @close="showSaveForm = false"
    />

    <overwrite-preset-popup
      v-if="presetToOverwriteWith"
      @confirm="handlePresetOverwriteConfirmation"
      @cancel="presetToOverwriteWith = null"
      @close="presetToOverwriteWith = null"
    />
  </div>
</template>

<script lang="ts" setup>
import { WtIconAction } from '@webitel/ui-sdk/components';
import { useEventBus } from '@webitel/ui-sdk/composables';
import { IconAction } from '@webitel/ui-sdk/enums';
import { computed, type Ref, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { EnginePresetQuery } from 'webitel-sdk';

import {
	createFiltersManager,
	FilterName,
	IFiltersManager,
} from '../../../filters';
import { AnyFilterConfig } from '../../../filters/modules/filterConfig/classes/FilterConfig';
import { addPreset, getPresetList, updatePreset } from '../../api/PresetQuery';
import OverwritePresetPopup from './overwrite-preset-popup.vue';
import SavePresetPopup, { SubmitConfig } from './save-preset-popup.vue';

const props = defineProps<{
	/**
	 * @description
	 * presets "section" namespace
	 */
	namespace: string;
	/**
	 * @author @dlohvinov
	 * serves as a source for local filters manager
	 */
	filtersManager: IFiltersManager;
	/**
	 * @description
	 * include in preset only filter values related to filters panel
	 */
	filtersIncluded: FilterName[];
	filterConfigs: AnyFilterConfig[];
}>();

const eventBus = useEventBus();

const localFiltersManager = reactive(createFiltersManager());

watch(
	props.filtersManager,
	() => {
		localFiltersManager.reset();
		localFiltersManager.fromString(
			props.filtersManager.toString({
				include: props.filtersIncluded,
			}),
		);
	},
	{
		immediate: true,
	},
);

const { t } = useI18n();

/**
 * disable "save" btn if there's nothing to save
 * */
const disableAction = computed(() => {
	return !localFiltersManager.getAllKeys().length;
});

/**
 * visibility flag
 * */
const showSaveForm = ref(false);

/** lets a parent (e.g. filters actions menu) open the popup without the icon */
defineExpose({
	open: () => {
		showSaveForm.value = true;
	},
	disabled: disableAction,
});

/**
 * if preset with the same name already exists, this will be suggested to set to that preset
 */
const presetToOverwriteWith: Ref<EnginePresetQuery | null> = ref(null);

const handlePresetSubmit = async (
	preset: EnginePresetQuery,
	{ onCompleted }: SubmitConfig = {},
) => {
	try {
		await addPreset({
			preset,
			namespace: props.namespace,
		});

		eventBus?.$emit('notification', {
			type: 'success',
			text: t('systemNotifications.success.create', {
				entity: t('webitelUI.filters.presets.preset'),
			}),
		});

		showSaveForm.value = false;
	} catch (err) {
		if (
			(
				err as
					| {
							status?: number;
					  }
					| undefined
			)?.status === 409
		) {
			presetToOverwriteWith.value = preset;
		}
		throw err;
	} finally {
		if (onCompleted) onCompleted();
	}
};

const handlePresetOverwriteConfirmation = async ({
	onCompleted,
}: SubmitConfig) => {
	try {
		const name = presetToOverwriteWith.value?.name;
		const { items } = await getPresetList(
			{
				search: name,
				size: 1000,
				presetNamespace: props.namespace,
			},
			{
				transformers: {
					useStarToSearch: false,
				},
			},
		);
		const existingPreset = items?.find(
			(item: EnginePresetQuery) => item.name === name,
		);
		if (!existingPreset) {
			const error = new Error(`Preset "${name}" was not found`);
			eventBus?.$emit('notification', {
				type: 'error',
				text: error.message,
			});
			throw error;
		}
		await updatePreset({
			id: existingPreset.id,
			item: {
				...presetToOverwriteWith.value,
			},
			namespace: props.namespace,
		});

		eventBus?.$emit('notification', {
			type: 'success',
			text: t('systemNotifications.success.update', {
				entity: t('webitelUI.filters.presets.preset'),
			}),
		});

		presetToOverwriteWith.value = null;
		showSaveForm.value = false;
	} finally {
		if (onCompleted) onCompleted();
	}
};
</script>

<style scoped></style>
