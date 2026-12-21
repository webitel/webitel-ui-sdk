/** App locale codes that are not BCP 47 tags `Intl` understands. */
const INTL_LOCALE_ALIASES: Record<string, string> = {
	kz: 'kk',
	ua: 'uk',
};

/** The app locale as a tag `Intl` supports; `en` when it supports none. */
export const toIntlLocale = (locale: string) => {
	const candidate = INTL_LOCALE_ALIASES[locale] ?? locale;
	try {
		return Intl.DateTimeFormat.supportedLocalesOf(candidate).length
			? candidate
			: 'en';
	} catch {
		return 'en';
	}
};
