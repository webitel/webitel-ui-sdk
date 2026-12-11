import JSZip from 'jszip';

import { _wtUiLog } from '../../../scripts/logger';
import type {
	FilesExportResult,
	UseFilesExportOptions,
	UseFilesExportReturn,
} from '../types/filesExport';
import { getFile, handleMimeType, saveZip } from '../utils/utils';
import { useFilesExportProgress } from './useFilesExportProgress';

export const useFilesExport = (
	defaults?: UseFilesExportOptions,
): UseFilesExportReturn => {
	const {
		isLoading,
		downloadStatus,
		zippingStatus,
		start: startProgress,
		updateDownloadStatus,
		updateZippingStatus,
		reset: resetProgress,
	} = useFilesExportProgress();

	const fillZip = async (
		zip: JSZip,
		options: UseFilesExportOptions,
	): Promise<FilesExportResult> => {
		const { fetch, skipFilesWithError } = options;
		let page = 1;
		let hasNext = true;
		let downloaded = 0;
		let skipped = 0;
		let lastError: unknown;
		do {
			const { items, next } = await fetch({
				page,
				size: 1000,
			});
			for (const item of items) {
				try {
					const file = await getFile(item, options);
					const itemFilename = handleMimeType(item);
					zip.file(itemFilename, file);
					downloaded++;
					updateDownloadStatus(downloadStatus.value.count + 1);
				} catch (err) {
					_wtUiLog.warn({
						entity: 'script',
						module: 'FilesExport',
					})(`An error occurred while downloading a file id=${item.id}`, err);
					if (!skipFilesWithError) {
						throw err;
					}
					skipped++;
					lastError = err;
				}
			}
			hasNext = next;
			page++;
		} while (hasNext);

		if (skipped && !downloaded) {
			throw lastError;
		}
		return {
			downloaded,
			skipped,
		};
	};

	const generateZip = (zip: JSZip): Promise<Blob> =>
		zip.generateAsync(
			{
				type: 'blob',
			},
			(progress) => {
				updateZippingStatus(progress.percent);
			},
		);

	const exportFiles = async (options = defaults) => {
		if (!options) {
			throw new Error('export options are required');
		}
		startProgress();
		try {
			const zip = new JSZip();
			const result = await fillZip(zip, options);
			const blob = await generateZip(zip);
			saveZip(blob, options.filename ?? 'export');
			return result;
		} finally {
			resetProgress();
		}
	};

	return {
		isLoading,
		downloadStatus,
		zippingStatus,

		exportFiles,
	};
};
