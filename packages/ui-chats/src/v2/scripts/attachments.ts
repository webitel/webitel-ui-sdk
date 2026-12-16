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

/** One attachment of a message, `images[]` first, then `documents[]`. */
interface AttachmentEntry {
	key: string;
	attachment: ChatImage & ChatDocument;
	/**
	 * Drawn as an image: everything in `images[]`, and a document with an
	 * image MIME, since SDK ADR 5 sends every image as a document.
	 */
	isImage: boolean;
}

/** Most browsers cannot draw HEIC / HEIF; those go out as file cards. */
const UNDRAWABLE_IMAGE_MIME = /hei[cf]/i;

const toEntries = (message: ChatMessage): AttachmentEntry[] => [
	...(message.images ?? []).map((image, index) => ({
		key: image.id ?? `${message.id}-image-${index}`,
		attachment: image,
		isImage: true,
	})),
	...(message.documents ?? []).map((document, index) => ({
		key: document.id ?? `${message.id}-document-${index}`,
		attachment: document,
		isImage: /^image\//i.test(document.mime ?? ''),
	})),
];

/** an image the browser can draw, whatever its URL */
const isDrawable = ({ attachment, isImage }: AttachmentEntry): boolean =>
	isImage && !UNDRAWABLE_IMAGE_MIME.test(attachment.mime ?? '');

const toImageCell = ({ key, attachment }: AttachmentEntry): ChatImageCell => ({
	key,
	image: attachment,
	isGif: attachment.mime?.toLowerCase() === 'image/gif',
});

const mediaKind = (mime: string | undefined): 'audio' | 'video' | null => {
	const value = mime?.toLowerCase() ?? '';
	if (value.startsWith('audio/')) return 'audio';
	if (value.startsWith('video/')) return 'video';
	return null;
};

/**
 * A file card name: the attachment's own, else the URL's last segment when it
 * looks like a file name, else "image" / "file" with the MIME subtype. Signed
 * storage links often end in an id or an action ("…/123/download"), which is
 * no name at all.
 */
const fileName = ({ attachment, isImage }: AttachmentEntry): string => {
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
	const stem = isImage ? 'image' : 'file';
	const subtype = attachment.mime?.split('/')[1]?.toLowerCase() ?? '';
	return /^[a-z0-9]{1,5}$/.test(subtype) ? `${stem}.${subtype}` : stem;
};

export const hasAttachments = (message: ChatMessage): boolean =>
	!!(message.images?.length || message.documents?.length);

/**
 * How a message draws its attachments: the image grid, then players, then
 * file cards.
 *
 * - An image needs a safe URL, else it is a file card, never a broken `<img>`.
 * - While the message is sending, audio and video are file cards: a player has
 *   nothing to play before the upload ends (AC_30.01.05).
 * - `failed`: the operator's own message that was not sent, as the not-sent
 *   design draws it: every image a tile whatever its URL, every other
 *   attachment a file card with no link. A send this client gave up on never
 *   reached storage; one the server failed may have, but the design shows
 *   neither.
 */
export const classifyAttachments = ({
	message,
	failed = false,
}: {
	message: ChatMessage;
	failed?: boolean;
}): ClassifiedAttachments => {
	const result: ClassifiedAttachments = {
		images: [],
		media: [],
		files: [],
	};
	const canPlay = !failed && message.status !== 'sending';

	for (const entry of toEntries(message)) {
		const { key, attachment, isImage } = entry;
		if (isDrawable(entry) && (failed || isSafeAttachmentUrl(attachment.url))) {
			result.images.push(toImageCell(entry));
			continue;
		}
		const kind =
			canPlay && !isImage && isPlayableAttachmentUrl(attachment.url)
				? mediaKind(attachment.mime)
				: null;
		if (kind) {
			result.media.push({
				key,
				document: attachment,
				kind,
			});
			continue;
		}
		result.files.push({
			key,
			name: fileName(entry),
			size: attachment.size,
			mime: attachment.mime,
			// the card keeps its name; only an unsafe or unsent link is dropped
			url: failed ? undefined : toSafeAttachmentUrl(attachment.url),
		});
	}

	return result;
};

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
			: toEntries(message)
					.filter(
						(entry) =>
							isDrawable(entry) &&
							isSafeAttachmentUrl(entry.attachment.url) &&
							!isLocalPreviewUrl(entry.attachment.url),
					)
					.map(({ key, attachment }) => ({
						key,
						src: attachment.url as string,
					})),
	);
