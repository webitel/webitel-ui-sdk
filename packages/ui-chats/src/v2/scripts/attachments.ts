import {
	isPlayableAttachmentUrl,
	isSafeAttachmentUrl,
	toSafeAttachmentUrl,
} from '../../shared/scripts/isSafeAttachmentUrl';
import type { ChatDocument, ChatImage, ChatMessage } from '../types';

export interface ChatFileCard {
	key: string;
	name: string;
	/** bytes */
	size?: number;
	mime?: string;
	url?: string;
}

export interface ChatImageCell {
	key: string;
	image: ChatImage;
	/** `image/gif`: the cell carries a "GIF" chip */
	isGif: boolean;
}

export interface ClassifiedAttachments {
	images: ChatImageCell[];
	media: Array<{
		key: string;
		document: ChatDocument;
		kind: 'audio' | 'video';
	}>;
	files: ChatFileCard[];
}

export interface GalleryImage {
	key: string;
	src: string;
}

export const imageKey = (
	message: ChatMessage,
	image: ChatImage,
	index: number,
): string => image.id ?? `${message.id}-image-${index}`;

const documentKey = (
	message: ChatMessage,
	document: ChatDocument,
	index: number,
): string => document.id ?? `${message.id}-document-${index}`;

/** Most browsers cannot draw HEIC / HEIF; those go out as file cards. */
const UNDRAWABLE_IMAGE_MIME = /hei[cf]/i;

export const isRenderableImage = (image: ChatImage): boolean =>
	isSafeAttachmentUrl(image.url) &&
	!UNDRAWABLE_IMAGE_MIME.test(image.mime ?? '');

/** an image MIME the browser can draw, whatever the URL */
const isDrawableImageMime = (mime: string | undefined): boolean =>
	/^image\//i.test(mime ?? '') && !UNDRAWABLE_IMAGE_MIME.test(mime ?? '');

const isGifMime = (mime: string | undefined): boolean =>
	mime?.toLowerCase() === 'image/gif';

/** A document as the image it is; its size goes, the grid has no use for it. */
const documentAsImage = (document: ChatDocument): ChatImage => ({
	id: document.id,
	url: document.url,
	mime: document.mime,
	name: document.name,
});

/**
 * A document drawn as an image: SDK ADR 5 sends every image as a document, so
 * one with a drawable image MIME and a safe URL joins the grid. With no safe
 * URL it stays a file card, never a broken `<img>`.
 */
const isImageDocument = (document: ChatDocument): boolean =>
	isDrawableImageMime(document.mime) && isSafeAttachmentUrl(document.url);

const imageCell = ({
	key,
	image,
}: {
	key: string;
	image: ChatImage;
}): ChatImageCell => ({
	key,
	image,
	isGif: isGifMime(image.mime),
});

/**
 * The images a message draws in its grid, in grid order: `images[]` first,
 * then the documents that are images.
 */
const drawableImageCells = (message: ChatMessage): ChatImageCell[] => [
	...(message.images ?? []).flatMap((image, index) =>
		isRenderableImage(image)
			? [
					imageCell({
						key: imageKey(message, image, index),
						image,
					}),
				]
			: [],
	),
	...(message.documents ?? []).flatMap((document, index) =>
		isImageDocument(document)
			? [
					imageCell({
						key: documentKey(message, document, index),
						image: documentAsImage(document),
					}),
				]
			: [],
	),
];

export type ImageGridVariant = 'single' | 'pair' | 'trio';

export interface ImageGridLayout {
	variant: ImageGridVariant;
	/** cells drawn; the grid shows three at most */
	visibleCount: number;
	/** images past the third, shown as "+N" on the last cell */
	hiddenCount: number;
}

const GRID_VARIANTS: readonly ImageGridVariant[] = [
	'single',
	'pair',
	'trio',
];
const GRID_MAX_CELLS = GRID_VARIANTS.length;

/** The Figma `Img` set: one, two side by side, or one big and two small. */
export const getImageGridLayout = ({
	count,
}: {
	count: number;
}): ImageGridLayout => {
	const visibleCount = Math.min(Math.max(count, 1), GRID_MAX_CELLS);
	return {
		variant: GRID_VARIANTS[visibleCount - 1],
		visibleCount,
		hiddenCount: Math.max(count - GRID_MAX_CELLS, 0),
	};
};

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
const DOCUMENT_MIME =
	/^(text\/|application\/(pdf|msword|rtf|xml|json|vnd\.openxmlformats-officedocument\.(wordprocessingml|presentationml)|vnd\.oasis\.opendocument\.(text|presentation)|vnd\.ms-powerpoint))/i;
const ARCHIVE_OR_TABLE_MIME =
	/^text\/(csv|tab-separated-values)|^application\/(zip|x-zip-compressed|x-rar-compressed|vnd\.rar|x-7z-compressed|x-tar|gzip|x-gzip|x-bzip2|x-xz|vnd\.ms-excel|vnd\.openxmlformats-officedocument\.spreadsheetml|vnd\.oasis\.opendocument\.spreadsheet)/i;

/** The file's extension, lower case, from its name; '' when it has none. */
export const getFileExtension = ({ name }: { name: string }): string =>
	/\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? '';

/** The ui-sdk icon of a file card. */
export const getFileIconName = ({
	name,
	mime,
}: {
	name: string;
	mime: string;
}): string => {
	const extension = getFileExtension({
		name,
	});
	if (DOCUMENT_EXTENSIONS.has(extension)) return 'docs';
	if (ARCHIVE_OR_TABLE_EXTENSIONS.has(extension)) return 'table';
	if (ARCHIVE_OR_TABLE_MIME.test(mime)) return 'table';
	if (DOCUMENT_MIME.test(mime)) return 'docs';
	const group = mime.toLowerCase().split('/')[0];
	if (group === 'image' || group === 'video' || group === 'audio') {
		return `preview-tag-${group}`;
	}
	return 'preview-tag-application';
};

const mediaKind = (mime: string | undefined): 'audio' | 'video' | null => {
	const value = mime?.toLowerCase() ?? '';
	if (value.startsWith('audio/')) return 'audio';
	if (value.startsWith('video/')) return 'video';
	return null;
};

/**
 * A MIME's subtype when it reads as a file extension ("pdf", "heic"), else
 * ''. "vnd.openxmlformats-officedocument.spreadsheetml.sheet" reads as none.
 */
export const getMimeExtension = ({ mime }: { mime?: string }): string => {
	const subtype = mime?.split('/')[1]?.toLowerCase() ?? '';
	return /^[a-z0-9]{1,5}$/.test(subtype) ? subtype : '';
};

/**
 * A file card name when the attachment brings none: the URL's last segment
 * when it looks like a file name, else "<stem>.<subtype>". Signed storage
 * links often end in an id or an action ("…/123/download"), which is no name
 * at all.
 */
const attachmentFileName = ({
	attachment,
	stem,
}: {
	attachment: {
		name?: string;
		url?: string;
		mime?: string;
	};
	stem: 'image' | 'file';
}): string => {
	if (attachment.name) return attachment.name;
	if (attachment.url) {
		try {
			const segment = decodeURIComponent(
				new URL(attachment.url, 'http://localhost').pathname.split('/').pop() ??
					'',
			);
			if (/\.[a-z0-9]+$/i.test(segment)) return segment;
		} catch {
			// malformed URL or escape: fall through to the generic name
		}
	}
	const extension = getMimeExtension({
		mime: attachment.mime,
	});
	return extension ? `${stem}.${extension}` : stem;
};

/** The file card name of an image the browser cannot draw. */
const imageFileName = (image: ChatImage): string =>
	attachmentFileName({
		attachment: image,
		stem: 'image',
	});

/** The file card name of a document, named or not. */
const documentFileName = (document: ChatDocument): string =>
	attachmentFileName({
		attachment: document,
		stem: 'file',
	});

export const hasAttachments = (message: ChatMessage): boolean =>
	!!(message.images?.length || message.documents?.length);

const toFileCard = ({
	key,
	document,
}: {
	key: string;
	document: ChatDocument;
}): ChatFileCard => ({
	key,
	name: documentFileName(document),
	size: document.size,
	mime: document.mime,
	url: toSafeAttachmentUrl(document.url),
});

export const classifyAttachments = (
	message: ChatMessage,
): ClassifiedAttachments => {
	const result: ClassifiedAttachments = {
		images: drawableImageCells(message),
		media: [],
		files: [],
	};
	// a player has nothing to play before the upload ends (AC_30.01.05)
	const isSending = message.status === 'sending';

	(message.images ?? []).forEach((image, index) => {
		if (isRenderableImage(image)) return;
		result.files.push({
			key: imageKey(message, image, index),
			name: imageFileName(image),
			mime: image.mime,
			// the card keeps its name; only the unsafe link is dropped
			url: toSafeAttachmentUrl(image.url),
		});
	});

	(message.documents ?? []).forEach((document, index) => {
		if (isImageDocument(document)) return;
		const key = documentKey(message, document, index);
		const kind =
			!isSending && isPlayableAttachmentUrl(document.url)
				? mediaKind(document.mime)
				: null;
		if (kind) {
			result.media.push({
				key,
				document,
				kind,
			});
		} else {
			result.files.push(
				toFileCard({
					key,
					document,
				}),
			);
		}
	});

	return result;
};

/**
 * The attachments of the operator's own message that was not sent, as the
 * not-sent design draws them: every image a placeholder tile, whatever its
 * URL, and every document a file card, audio and video included, with no
 * link. A send this client gave up on never reached storage; one the server
 * failed may have, but the design shows neither.
 */
export const classifyUnsentAttachments = (
	message: ChatMessage,
): ClassifiedAttachments => {
	const images = (message.images ?? []).map((image, index) => ({
		key: imageKey(message, image, index),
		image,
	}));
	const documents = (message.documents ?? []).map((document, index) => ({
		key: documentKey(message, document, index),
		document,
	}));
	// as while sending: HEIC / HEIF are file cards, other images are tiles
	const isImageTile = (image: ChatImage) =>
		!UNDRAWABLE_IMAGE_MIME.test(image.mime ?? '');
	const isDocumentTile = (document: ChatDocument) =>
		isDrawableImageMime(document.mime);
	return {
		images: [
			...images
				.filter(({ image }) => isImageTile(image))
				.map(({ key, image }) =>
					imageCell({
						key,
						image,
					}),
				),
			// SDK ADR 5: an image goes out as a document, and fails as one
			...documents
				.filter(({ document }) => isDocumentTile(document))
				.map(({ key, document }) =>
					imageCell({
						key,
						image: documentAsImage(document),
					}),
				),
		],
		media: [],
		files: [
			...images
				.filter(({ image }) => !isImageTile(image))
				.map(({ key, image }) => ({
					key,
					name: imageFileName(image),
					mime: image.mime,
				})),
			...documents
				.filter(({ document }) => !isDocumentTile(document))
				.map(({ key, document }) => ({
					key,
					name: documentFileName(document),
					size: document.size,
					mime: document.mime,
				})),
		],
	};
};

/** an upload's local preview, revoked by the SDK once the server's copy arrives */
export const isLocalPreviewUrl = (url: string | undefined): boolean =>
	url?.startsWith('blob:') ?? false;

/**
 * Every drawable image across the history, in history order. The operator's
 * own failed images draw as tiles that open nothing, so their place in the
 * gallery is only reached by paging; anyone else's failed image still opens.
 * A message still sending is left out, and so is any `blob:` image: the SDK
 * keeps the local preview of an upload until the server's copy arrives, even
 * after the send succeeds, and then revokes it.
 */
export const collectGalleryImages = (
	messages: readonly ChatMessage[],
): GalleryImage[] =>
	messages.flatMap((message) =>
		message.deleted || message.status === 'sending'
			? []
			: drawableImageCells(message).flatMap(({ key, image }) =>
					isLocalPreviewUrl(image.url)
						? []
						: [
								{
									key,
									src: image.url as string,
								},
							],
				),
	);
