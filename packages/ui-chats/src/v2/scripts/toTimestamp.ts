/** Unix ms; `null` when absent or unusable (0 included). */
export const toTimestamp = (
	value: string | number | undefined | null,
): number | null => {
	if (value === undefined || value === null || value === '') return null;
	const parsed = Number(value);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};
