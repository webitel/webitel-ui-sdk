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

export interface ClassifiedAttachments {
	images: Array<{
		key: string;
		image: ChatImage;
	}>;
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

const mediaKind = (mime: string | undefined): 'audio' | 'video' | null => {
	const value = mime?.toLowerCase() ?? '';
	if (value.startsWith('audio/')) return 'audio';
	if (value.startsWith('video/')) return 'video';
	return null;
};

/**
 * A file card name for an image the browser cannot draw: the URL's last
 * segment when it looks like a file name, else "image.<subtype>". Signed
 * storage links often end in an id or an action ("…/123/download"), which
 * is no name at all.
 */
const imageFileName = (image: ChatImage): string => {
	if (image.url) {
		try {
			const segment = decodeURIComponent(
				new URL(image.url, 'http://localhost').pathname.split('/').pop() ?? '',
			);
			if (/\.[a-z0-9]+$/i.test(segment)) return segment;
		} catch {
			// malformed URL or escape: fall through to the generic name
		}
	}
	const subtype = image.mime?.split('/')[1];
	return subtype ? `image.${subtype}` : 'image';
};

export const hasAttachments = (message: ChatMessage): boolean =>
	!!(message.images?.length || message.documents?.length);

export const classifyAttachments = (
	message: ChatMessage,
): ClassifiedAttachments => {
	const result: ClassifiedAttachments = {
		images: [],
		media: [],
		files: [],
	};

	(message.images ?? []).forEach((image, index) => {
		const key = imageKey(message, image, index);
		if (isRenderableImage(image)) {
			result.images.push({
				key,
				image,
			});
		} else {
			result.files.push({
				key,
				name: imageFileName(image),
				mime: image.mime,
				// the card keeps its name; only the unsafe link is dropped
				url: toSafeAttachmentUrl(image.url),
			});
		}
	});

	(message.documents ?? []).forEach((document, index) => {
		const key = documentKey(message, document, index);
		const kind = isPlayableAttachmentUrl(document.url)
			? mediaKind(document.mime)
			: null;
		if (kind) {
			result.media.push({
				key,
				document,
				kind,
			});
		} else {
			result.files.push({
				key,
				name: document.name ?? '',
				size: document.size,
				mime: document.mime,
				url: toSafeAttachmentUrl(document.url),
			});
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
): ClassifiedAttachments => ({
	images: (message.images ?? []).map((image, index) => ({
		key: imageKey(message, image, index),
		image,
	})),
	media: [],
	files: (message.documents ?? []).map((document, index) => ({
		key: documentKey(message, document, index),
		name: document.name ?? '',
		size: document.size,
		mime: document.mime,
	})),
});

/**
 * Every drawable image across the history, in history order. The operator's
 * own failed images draw as tiles that open nothing, so their place in the
 * gallery is only reached by paging; anyone else's failed image still opens.
 */
export const collectGalleryImages = (
	messages: readonly ChatMessage[],
): GalleryImage[] =>
	messages.flatMap((message) =>
		message.deleted
			? []
			: (message.images ?? []).flatMap((image, index) =>
					isRenderableImage(image)
						? [
								{
									key: imageKey(message, image, index),
									src: image.url as string,
								},
							]
						: [],
				),
	);
