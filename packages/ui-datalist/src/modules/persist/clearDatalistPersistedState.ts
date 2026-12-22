const accountBoundKeySuffixes = [
	'/filters',
	'/searchMode',
	'presets/preset',
];

export const clearDatalistPersistedState = () => {
	for (const storage of [
		sessionStorage,
		localStorage,
	]) {
		for (const key of Object.keys(storage)) {
			if (accountBoundKeySuffixes.some((suffix) => key.endsWith(suffix))) {
				storage.removeItem(key);
			}
		}
	}
};
