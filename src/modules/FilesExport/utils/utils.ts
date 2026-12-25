import { saveAs } from 'file-saver-es';
import jszipUtils from 'jszip-utils';

import { toZipEntryName } from '../../../scripts/file/storageFile/zipEntryName';

import type { ExportedItem } from '../types/types';

export function saveZip(blob: Blob, filename: string) {
	saveAs(blob, `${filename}.zip`);
}

export function fetchFileBinary(url: string): Promise<string | ArrayBuffer> {
	return new Promise((resolve, reject) => {
		jszipUtils.getBinaryContent(url, (err, data) => {
			if (err) reject(err);
			else resolve(data);
		});
	});
}

export function handleMimeType(item: ExportedItem): string {
	const name = toZipEntryName(item.name, String(item.id));
	if (name.lastIndexOf('.') > 0) return name;

	const mimeExt = item.mimeType?.split('/').pop();

	return mimeExt ? `${name}.${mimeExt}` : name;
}
