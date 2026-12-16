import type { AttachKind } from '../../../types';

/** One picked file as the "Attach files" modal shows it. */
export interface AttachPreviewItem {
	key: number;
	file: File;
	/** what the modal draws from the file; `null` draws an icon */
	preview: 'image' | 'video' | null;
	/** object URL of the file, for `image` and `video` previews only */
	url?: string;
	/** blurred with a spinner until the image loads or the video's metadata arrives */
	isLoading: boolean;
	/** seconds, once a video's metadata is in */
	duration?: number;
}

/** Most browsers cannot draw HEIC / HEIF. */
const UNDRAWABLE_IMAGE_MIME = /hei[cf]/i;

const previewKind = ({
	file,
	kind,
}: {
	file: File;
	kind: AttachKind;
}): AttachPreviewItem['preview'] => {
	const mime = file.type.toLowerCase();
	if (mime.startsWith('image/') && !UNDRAWABLE_IMAGE_MIME.test(mime)) {
		return 'image';
	}
	// the File list shows videos as files, like the design does
	if (kind === 'media' && mime.startsWith('video/')) return 'video';
	return null;
};

let nextKey = 0;

/**
 * Creates an object URL for every file it can preview. The caller owns them:
 * revoke each `url` when the item goes.
 */
export const toPreviewItems = ({
	files,
	kind,
}: {
	files: File[];
	kind: AttachKind;
}): AttachPreviewItem[] =>
	files.map((file) => {
		const preview = previewKind({
			file,
			kind,
		});
		return {
			key: nextKey++,
			file,
			preview,
			url: preview ? URL.createObjectURL(file) : undefined,
			isLoading: preview !== null,
		};
	});

/**
 * The media grid's cell width, in a 6-column grid: rows of three, with what
 * does not fill a row of three laid out in halves (2 → one row of two,
 * 4 → two rows of two, 5 → three and two). One file is a single 256px cell.
 */
export const cellSpan = ({
	index,
	count,
}: {
	index: number;
	count: number;
}): 'single' | 'half' | 'third' => {
	if (count === 1) return 'single';
	let halves = 0;
	if (count === 2 || count === 4) halves = count;
	else if (count % 3 === 2) halves = 2;
	else if (count % 3 === 1) halves = 4;
	return index >= count - halves ? 'half' : 'third';
};

/** `report.pdf` → `pdf`; a name without one falls back to the MIME subtype. */
export const fileExtension = (file: File): string => {
	const match = /\.([a-z0-9]+)$/i.exec(file.name);
	if (match) return match[1].toLowerCase();
	return file.type.split('/')[1]?.toLowerCase() ?? '';
};
