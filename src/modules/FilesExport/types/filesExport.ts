import type { Ref } from 'vue';

export type ExportedItem = {
	name: string; // file name inside zip
	mimeType?: string;
} & Record<string, unknown>;

export type FetchList<T> = (params: { page: number; size: number }) => Promise<{
	items: T[];
	next: boolean;
}>;

export type UseFilesExportOptions = {
	getFileURL?: (item: ExportedItem) => string;
	getFileBlob?: (item: ExportedItem) => Promise<Blob>;
	fetch: ({ page, size }: { page: number; size?: number }) => Promise<{
		items: ExportedItem[];
		next: boolean;
	}>;
	filename?: string;
	skipFilesWithError?: boolean;
};

export type FilesExportResult = {
	downloaded: number;
	skipped: number;
};

export type ExportedFileSource = Pick<
	UseFilesExportOptions,
	'getFileURL' | 'getFileBlob'
>;

export type FilesExportProgressStatus = {
	isLoading: Ref<boolean>;
	downloadStatus: Ref<{
		count: number;
	}>;
	zippingStatus: Ref<{
		percent: number;
	}>;
};

export type UseFilesExportReturn = {
	exportFiles: (options?: UseFilesExportOptions) => Promise<FilesExportResult>;
} & FilesExportProgressStatus;
