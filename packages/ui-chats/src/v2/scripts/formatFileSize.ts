const UNITS = [
	'B',
	'kB',
	'MB',
	'GB',
] as const;
const BASE = 1024;

/**
 * "66 kB", "2.1 MB": the design's units over ui-sdk `prettifyFileSize`'s
 * base and rounding, so a size reads the same number in every app;
 * '' for what is no number of bytes.
 */
export const formatFileSize = (size: number | string | undefined): string => {
	const bytes = Number(size);
	if (!Number.isFinite(bytes) || bytes < 0) return '';
	const exponent = Math.min(
		Math.max(Math.floor(Math.log(bytes) / Math.log(BASE)), 0),
		UNITS.length - 1,
	);
	return `${Number.parseFloat((bytes / BASE ** exponent).toFixed(2))} ${UNITS[exponent]}`;
};
