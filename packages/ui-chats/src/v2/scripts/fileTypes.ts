/** Most browsers cannot draw HEIC / HEIF; those go out as file cards. */
const UNDRAWABLE_IMAGE_MIME = /hei[cf]/i;

/** An image MIME the browser cannot draw; such an image is a file card. */
export const isUndrawableImage = ({ mime }: { mime?: string }): boolean =>
	UNDRAWABLE_IMAGE_MIME.test(mime ?? '');

// AC_30.01.04 groups file icons as documents, archives/tables and the rest.
// TODO(WS-143): the design's per-extension icons are not in ui-sdk yet (TECH_DEBT.md)
const DOCUMENT_EXTENSIONS = new Set([
	'pdf',
	'doc',
	'docx',
	'odt',
	'rtf',
	'txt',
	'md',
	'xml',
	'html',
	'htm',
	'json',
	'ppt',
	'pptx',
	'odp',
	'pages',
	'key',
	'epub',
]);

const ARCHIVE_OR_TABLE_EXTENSIONS = new Set([
	'zip',
	'rar',
	'7z',
	'tar',
	'gz',
	'tgz',
	'bz2',
	'xz',
	'xls',
	'xlsx',
	'xlsm',
	'ods',
	'csv',
	'tsv',
	'numbers',
]);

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

/** The ui-sdk icon of a file card. */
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
	if (DOCUMENT_EXTENSIONS.has(extension)) return 'docs';
	if (ARCHIVE_OR_TABLE_EXTENSIONS.has(extension)) return 'table';
	const group = mime?.toLowerCase().split('/')[0];
	if (group === 'image' || group === 'video' || group === 'audio') {
		return `preview-tag-${group}`;
	}
	return 'preview-tag-application';
};
