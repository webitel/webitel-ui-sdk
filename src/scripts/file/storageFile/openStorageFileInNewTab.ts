import { isSafeUrlScheme } from '../../isSafeUrlScheme';
import { saveBlobAsFile } from './saveBlobAsFile';

interface OpenStorageFileInNewTabParams {
	id?: string;
	/** Any storage URL — a media stream, for one. Takes precedence over `id`. */
	url?: string;
	name?: string;
}

// no html or svg: a blob: document runs in this origin
const INLINE_SAFE_MIME_TYPES = new Set([
	'application/pdf',
	'image/png',
	'image/jpeg',
	'image/gif',
	'image/webp',
	'text/plain',
]);

const INLINE_SAFE_MIME_PREFIXES = [
	'audio/',
	'video/',
];

/** The new tab needs the object URL to still resolve while it loads. */
const OBJECT_URL_TTL_MS = 60_000;

const isInlineSafeMimeType = (mimeType: string): boolean => {
	const type = mimeType.split(';')[0].trim().toLowerCase();

	return (
		INLINE_SAFE_MIME_TYPES.has(type) ||
		INLINE_SAFE_MIME_PREFIXES.some((prefix) => type.startsWith(prefix))
	);
};

export const openStorageFileInNewTab = async (
	item?: OpenStorageFileInNewTabParams,
) => {
	const token = localStorage.getItem('access-token');
	const source =
		item?.url ||
		(item?.id && token
			? `${import.meta.env.VITE_API_URL}/storage/file/${encodeURIComponent(item.id)}/download`
			: '');

	if (!isSafeUrlScheme(source)) return;

	const requestOptions: RequestInit | undefined =
		!item?.url && token
			? {
					headers: {
						'X-Webitel-Access': token,
					},
				}
			: undefined;

	// opened before the awaits below, while the user gesture still counts
	const newTab = window.open('', '_blank');

	// assigned, not 'noopener': with it window.open returns null
	if (newTab) newTab.opener = null;

	try {
		const response = await fetch(source, requestOptions);
		if (!response.ok) {
			throw new Error(`Failed to fetch file: ${response.statusText}`);
		}

		const blob = await response.blob();

		// popup blocked or a type that must not render: save to disk instead
		if (!newTab || !isInlineSafeMimeType(blob.type)) {
			newTab?.close();
			saveBlobAsFile(blob, item?.name);

			return;
		}

		const objectUrl = URL.createObjectURL(blob);

		newTab.location.href = objectUrl;

		setTimeout(() => URL.revokeObjectURL(objectUrl), OBJECT_URL_TTL_MS);
	} catch (error) {
		newTab?.close();
		console.error('Error opening file:', error);
	}
};
