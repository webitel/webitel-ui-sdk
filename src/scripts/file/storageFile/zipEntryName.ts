export const toZipEntryName = (
	name: string | undefined,
	fallback: string,
): string => {
	const baseName = name?.split(/[\\/]/).pop() ?? '';

	return !baseName || baseName === '.' || baseName === '..'
		? fallback
		: baseName;
};

export const createUniqueNameResolver = () => {
	const usedNames = new Set<string>();

	return (name: string): string => {
		const dotIndex = name.lastIndexOf('.');
		const stem = dotIndex > 0 ? name.slice(0, dotIndex) : name;
		const extension = dotIndex > 0 ? name.slice(dotIndex) : '';

		let candidate = name;
		for (let index = 1; usedNames.has(candidate); index++) {
			candidate = `${stem} (${index})${extension}`;
		}
		usedNames.add(candidate);

		return candidate;
	};
};
