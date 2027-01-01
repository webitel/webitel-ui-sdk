const ACCOUNT_KEY_SUFFIXES = [
	'/filters',
	'/searchMode',
	'presets/preset',
];

export const clearAccountStorage = () => {
	localStorage.removeItem('access-token');

	for (const storage of [
		sessionStorage,
		localStorage,
	]) {
		for (const key of Object.keys(storage)) {
			if (ACCOUNT_KEY_SUFFIXES.some((suffix) => key.endsWith(suffix))) {
				storage.removeItem(key);
			}
		}
	}
};
