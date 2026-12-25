import { saveAs } from 'file-saver-es';
import JSZip from 'jszip';

import { createUniqueNameResolver, toZipEntryName } from './zipEntryName';

interface FileToDownload {
	id: string;
	name: string;
}

interface DownloadFilesAsZipParams {
	filesToDownload: FileToDownload[];
	apiUrl: string;
	token?: string;
}

export const downloadFilesAsZip = async ({
	filesToDownload,
	apiUrl,
	token,
}: DownloadFilesAsZipParams) => {
	if (!filesToDownload?.length) return;

	const accessToken = token || localStorage.getItem('access-token');
	if (!accessToken)
		throw new Error('Failed to download files: no access token');

	const zip = new JSZip();
	const toUniqueName = createUniqueNameResolver();

	const filePromises = filesToDownload.map(async (item) => {
		const { id, name } = item;
		const entryName = toUniqueName(toZipEntryName(name, String(id)));
		const fileUrl = `${apiUrl}/storage/file/${encodeURIComponent(id)}/download`;

		try {
			const response = await fetch(fileUrl, {
				headers: {
					'X-Webitel-Access': accessToken,
				},
			});
			if (!response.ok) throw new Error(`Failed to download ${name}`);

			const blob = await response.blob();
			zip.file(entryName, blob, {
				binary: true,
			});
		} catch (error) {
			throw new Error(`Failed to download ${name}`, {
				cause: error,
			});
		}
	});

	await Promise.all(filePromises);

	try {
		const zipBlob = await zip.generateAsync({
			type: 'blob',
		});
		saveAs(zipBlob, 'files.zip');
	} catch (error) {
		throw new Error('Failed to create ZIP file', {
			cause: error,
		});
	}
};
