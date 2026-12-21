/** Most browsers cannot draw HEIC / HEIF; those go out as file cards. */
const UNDRAWABLE_IMAGE_MIME = /hei[cf]/i;

/** An image MIME the browser cannot draw; such an image is a file card. */
export const isUndrawableImage = ({ mime }: { mime?: string }): boolean =>
	UNDRAWABLE_IMAGE_MIME.test(mime ?? '');

/** Extensions with their own icon in the design's `File icon` set (Figma `16340:4103`). */
const ICON_EXTENSIONS = new Set([
	'avi',
	'css',
	'csv',
	'dll',
	'doc',
	'eps',
	'exe',
	'gif',
	'jpg',
	'mdd',
	'mkv',
	'mp4',
	'pdf',
	'php',
	'png',
	'ppt',
	'psd',
	'raw',
	'svg',
	'txt',
	'wav',
	'xls',
	'xml',
]);

/** spellings of the same format, drawn with its icon */
const EXTENSION_ALIASES: Record<string, string> = {
	jpeg: 'jpg',
	docx: 'doc',
	xlsx: 'xls',
	pptx: 'ppt',
};

/**
 * The file's extension, lower case: from its name, else from the MIME
 * subtype when that reads as one ("pdf", not
 * "vnd.openxmlformats-officedocument.spreadsheetml.sheet"); '' when neither.
 */
export const getFileExtension = ({
	name,
	mime,
}: {
	name?: string;
	mime?: string;
}): string => {
	const fromName = /\.([a-z0-9]+)$/i.exec(name ?? '')?.[1];
	if (fromName) return fromName.toLowerCase();
	const subtype = mime?.split('/')[1]?.toLowerCase() ?? '';
	return /^[a-z0-9]{1,5}$/.test(subtype) ? subtype : '';
};

/** The ui-sdk icon of a file card: its extension's, else `file-any`. */
export const getFileIconName = ({
	name,
	mime,
}: {
	name?: string;
	mime?: string;
}): string => {
	const extension = getFileExtension({
		name,
		mime,
	});
	const iconExtension = EXTENSION_ALIASES[extension] ?? extension;
	return ICON_EXTENSIONS.has(iconExtension)
		? `file-${iconExtension}`
		: 'file-any';
};
