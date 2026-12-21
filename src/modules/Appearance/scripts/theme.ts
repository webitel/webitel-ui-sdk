export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';
const DARK_THEME_CLASS = 'theme--dark';

export const getCachedTheme = (): Theme =>
	localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';

export const applyTheme = (theme: string): Theme => {
	const isDark = theme === 'dark';
	document.documentElement.classList.toggle(DARK_THEME_CLASS, isDark);
	localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
	return isDark ? 'dark' : 'light';
};
