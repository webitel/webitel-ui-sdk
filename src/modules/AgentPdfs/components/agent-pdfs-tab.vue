<template>
	<section class="agent-pdfs-tab table-section__table-wrapper table-page table-wrapper--tab-table">
		<slot
			name="header"
			:selected="selected"
			:load-data-list="loadDataList"
			:ask-delete-confirmation="askDeleteConfirmation"
			:handle-delete="handleDelete"
			:download-archive="downloadArchive"
			:is-downloading-archive="isDownloadingArchive"
			:is-list-empty="!dataList?.length"
		/>

		<delete-confirmation-popup
			:shown="isDeleteConfirmationPopup"
			:callback="deleteCallback"
			:delete-count="deleteCount"
			@close="closeDelete"
		/>

		<wt-loader v-show="isLoading" />

		<wt-empty
			v-show="showEmpty"
			:image="imageEmpty"
			:headline="textEmpty"
		/>

		<div
			v-if="dataList?.length"
			class="table-section__table-wrapper"
		>
			<wt-table
				v-if="dataList?.length"
				:data="dataList"
				:headers="shownHeaders"
				:selected="selected"
				sortable
				resizable-columns
				reorderable-columns
				@sort="updateSort"
				@update:selected="updateSelected"
				@column-resize="columnResize"
				@column-reorder="columnReorder"
			>
				<template #preview="{ item }">
					<pdf-status-preview
						:status="item.status"
						:clickable="item.status === WebitelMediaExporterExportStatus.Done"
						@click="openPdfInNewWindow(item.fileId, item.name)"
					/>
				</template>

				<template #name="{ item }">
					{{ item.name }}
				</template>

				<template #status="{ item }">
					<pdf-status :status="item.status" />
				</template>

				<template #valid_until="{ item }">
					{{ prettifyTimestamp(item.validUntil) }}
				</template>

				<template #created_at="{ item }">
					{{ prettifyTimestamp(item.createdAt) }}
				</template>

				<template #created_by="{ item }">
					{{ item.createdBy }}
				</template>

				<template #actions="{ item }">
					<wt-loader
						v-if="isPdfDownloading(item.fileId)"
						:size="ComponentSize.SM"
					/>
					<wt-icon-action
						v-else
						action="download"
						:disabled="isDownloadDisabled(item)"
						@click="downloadPdf(item.fileId, item.name)"
					/>
					<wt-icon-action
						action="delete"
						:disabled="isDeleteDisabled(item) || !hasDeleteAccess"
						@click="
							askDeleteConfirmation({
								deleted: [item],
								callback: () => handleDelete([item]),
							})
							"
					/>
				</template>
			</wt-table>

			<wt-pagination
				:next="next"
				:prev="page > 1"
				:size="size"
				debounce
				@change="updateSize"
				@next="updatePage(page + 1)"
				@prev="updatePage(page - 1)"
			/>
		</div>
	</section>
</template>

<script
	lang="ts"
	setup
>
import {
	downloadFile,
	FileServicesAPI,
	getMediaUrl,
	type MediaUrlAuth,
	PdfServicesAPI,
} from '@webitel/api-services/api';
import { RelativeDatetimeValue } from '@webitel/api-services/enums';
import {
	type WebitelMediaExporterExportRecord,
	WebitelMediaExporterExportStatus,
} from '@webitel/api-services/gen/models';
import {
	downloadFile as downloadArchiveFile,
	FileFormat,
} from '@webitel/api-services/scripts';
import { WtEmpty } from '@webitel/ui-sdk/components';
import DeleteConfirmationPopup from '@webitel/ui-sdk/src/modules/DeleteConfirmationPopup/components/delete-confirmation-popup.vue';
import { useDeleteConfirmationPopup } from '@webitel/ui-sdk/src/modules/DeleteConfirmationPopup/composables/useDeleteConfirmationPopup';
import { useTableEmpty } from '@webitel/ui-sdk/src/modules/TableComponentModule/composables/useTableEmpty';
import { storeToRefs } from 'pinia';
import { computed, watch } from 'vue';
import { DatetimeFormat } from 'vue-i18n';

import { useDownloadAction } from '../../../composables/useDownloadAction/useDownloadAction';
import { ComponentSize, CrudAction } from '../../../enums';
import { FormatDateMode } from '../../../enums/FormatDateMode/FormatDateMode';
import { openStorageFileInNewTab } from '../../../scripts/file/storageFile/openStorageFileInNewTab';
import { formatDate } from '../../../utils/formatDate';
import type { AskDeleteConfirmationParams } from '../../DeleteConfirmationPopup/composables/useDeleteConfirmationPopup';
import PdfStatus from './pdf-status.vue';
import PdfStatusPreview from './pdf-status-preview.vue';

const props = defineProps<{
	store?: unknown;
	entityIdKey?: string;
	entityIdValue?: string | number;
	isCreatedAtFilter: boolean;
	onDeleteItem?: (item: WebitelMediaExporterExportRecord) => Promise<void>;
	access?: Partial<Record<CrudAction, boolean>>;
	/** [Claude] ui-sdk doesn't know the app's env, so the app supplies the API url and token for the PDF link */
	getMediaUrlAuth: () => MediaUrlAuth;
}>();

defineSlots<{
	header(props: {
		selected: WebitelMediaExporterExportRecord[];
		loadDataList: () => Promise<void>;
		askDeleteConfirmation: (params: AskDeleteConfirmationParams) => void;
		handleDelete: (items: WebitelMediaExporterExportRecord[]) => Promise<void>;
		downloadArchive: () => Promise<void>;
		isDownloadingArchive: boolean;
		isListEmpty: boolean;
	}): unknown;
}>();

const tableStore = props.store;

const {
	dataList,
	selected,
	error,
	isLoading,
	page,
	size,
	next,
	shownHeaders,
	filtersManager,
	isFiltersRestoring,
} = storeToRefs(tableStore);

const {
	initialize,
	loadDataList,
	updateSelected,
	updatePage,
	updateSize,
	updateSort,
	hasFilter,
	addFilter,
	columnResize,
	columnReorder,
} = tableStore;

/* [Claude] nested in the entity's card: the list persists to sessionStorage only, so the card can $reset it on leave without writing into the next route's query */
const pinEntityFilter = () => {
	if (!props.entityIdKey || !props.entityIdValue) return false;

	const pinned = filtersManager.value.getFilter(props.entityIdKey)?.value;
	if (pinned === props.entityIdValue) return false;

	/* [Claude] the store is shared by every entity, so an id left by the previous one is overwritten, not kept */
	addFilter({
		name: props.entityIdKey,
		value: props.entityIdValue,
	});

	return true;
};

watch(
	isFiltersRestoring,
	(isRestoring) => {
		if (!isRestoring && pinEntityFilter()) updatePage(1);
	},
	{
		flush: 'sync',
	},
);

initialize({
	parentId: props.entityIdValue,
});

const initializeDefaultFilters = () => {
	pinEntityFilter();

	if (!hasFilter('uploadedAt') && props.isCreatedAtFilter) {
		addFilter({
			name: 'uploadedAt',
			value: RelativeDatetimeValue.Today,
		});
	}
};

initializeDefaultFilters();

const prettifyTimestamp = (timestamp: string | number) => {
	if (!timestamp) return '';
	return formatDate(+timestamp, FormatDateMode.DATETIME);
};

const isDownloadDisabled = (item: WebitelMediaExporterExportRecord) => {
	return item.status !== WebitelMediaExporterExportStatus.Done;
};

const isDeleteDisabled = (item: WebitelMediaExporterExportRecord) => {
	return (
		item.status !== WebitelMediaExporterExportStatus.Done &&
		item.status !== WebitelMediaExporterExportStatus.Failed
	);
};

const hasDeleteAccess = computed(() => {
	return props.access?.delete ?? true;
});

const {
	isVisible: isDeleteConfirmationPopup,
	deleteCount,
	deleteCallback,

	askDeleteConfirmation,
	closeDelete,
} = useDeleteConfirmationPopup();

const tabFilters = computed(() =>
	filtersManager.value.getAllValues({
		exclude: [
			props.entityIdKey,
		],
	}),
);

const {
	showEmpty,
	image: imageEmpty,
	text: textEmpty,
} = useTableEmpty({
	dataList,
	error,
	filters: tabFilters,
	isLoading,
});

const handleDelete = async (items: WebitelMediaExporterExportRecord[]) => {
	const deleteEl = (el: WebitelMediaExporterExportRecord) => {
		// If status is failed, use deletePdfExportRecord with the export id
		if (el.status === WebitelMediaExporterExportStatus.Failed && el.id) {
			return PdfServicesAPI.delete(el.id);
		}
		// Otherwise, use custom delete function if provided
		if (props.onDeleteItem) {
			return props.onDeleteItem(el);
		}
		// Fallback to default implementation
		if (!el.fileId) return Promise.resolve();
		return FileServicesAPI.deleteScreenRecordingsByAgent({
			id: [
				el.fileId,
			],
			agentId: props.entityIdValue,
		});
	};

	try {
		await Promise.all(items.map(deleteEl));
	} finally {
		// If we're deleting all items from the current page, and we're not on the first page,
		// we should go to the previous page
		if (items.length === dataList.value.length && page.value > 1) {
			updatePage(page.value - 1);
		}
		await loadDataList();
	}
};

/* [Claude] separate instances: a row download must not spin the archive icon and vice versa */
const { isKeyLoading: isPdfDownloading, runDownload: runPdfDownload } =
	useDownloadAction();
const { isLoading: isDownloadingArchive, runDownload: runArchiveDownload } =
	useDownloadAction();

const downloadPdf = async (id: string, name?: string) => {
	await runPdfDownload(() => downloadFile(id, name), {
		key: id,
	});
};

const downloadArchive = async () => {
	if (!props.entityIdValue) return;

	await runArchiveDownload(async () => {
		const fileIds = selected.value.length
			? selected.value.map(
					(item: WebitelMediaExporterExportRecord) => item.fileId,
				)
			: undefined;

		const response = await PdfServicesAPI.downloadCallArchive({
			callId: props.entityIdValue,
			fileIds,
		});

		downloadArchiveFile({
			response,
			fileFormat: FileFormat.ZIP,
			filename: `pdfs-${props.entityIdValue}`,
		});
	});
};

const openPdfInNewWindow = (fileId: string, name?: string) => {
	const url = getMediaUrl(fileId, {
		auth: props.getMediaUrlAuth(),
	});

	return openStorageFileInNewTab({
		url,
		name,
	});
};
</script>

<style
	lang="scss"
	scoped
>
/* [Claude] table-section__table-wrapper stretches the tab so the pagination sits at the bottom; its gap is only meant between the table and the pagination */
.agent-pdfs-tab {
	gap: 0;
}
</style>
