import { saveBlobAsFile } from './saveBlobAsFile';

const getServerFileName = (disposition?: string | null) => {
	const encoded = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
	if (encoded) {
		try {
			return decodeURIComponent(encoded);
		} catch {
			return encoded;
		}
	}

	return disposition?.match(/filename="?([^";]+)"?/i)?.[1];
};

export const saveUrlAsFile = async (url: string, fallbackName: string) => {
	try {
		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(`Failed to fetch file: ${response.statusText}`);
		}

		const blob = await response.blob();
		const serverName = getServerFileName(
			response.headers.get('content-disposition'),
		);

		saveBlobAsFile(blob, serverName || fallbackName);
	} catch (error) {
		console.error('Error downloading file:', error);
	}
};
