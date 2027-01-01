import { isSameDay, isSameYear } from 'date-fns';
import { formatInTimeZone, toZonedTime } from 'date-fns-tz';

/** App locale codes that are not BCP 47 tags `Intl` understands. */
const INTL_LOCALE_ALIASES: Record<string, string> = {
	kz: 'kk',
	ua: 'uk',
};

/** [Claude] The browser's own time zone: the default when the app passes none. */
export const getBrowserTimeZone = (): string =>
	Intl.DateTimeFormat().resolvedOptions().timeZone;

const toIntlLocale = (locale: string) => {
	const candidate = INTL_LOCALE_ALIASES[locale] ?? locale;
	try {
		return Intl.DateTimeFormat.supportedLocalesOf(candidate).length
			? candidate
			: 'en';
	} catch {
		return 'en';
	}
};

export const isValidTimestamp = (timestamp: number): boolean =>
	!Number.isNaN(new Date(timestamp).getTime());

/**
 * Whether two instants fall on the same calendar day in `timeZone` (the
 * browser's by default).
 */
export const isSameDayInZone = (
	a: number,
	b: number,
	timeZone: string = getBrowserTimeZone(),
): boolean => isSameDay(toZonedTime(a, timeZone), toZonedTime(b, timeZone));

/** "Today" · "September 15" · "September 15, 2025" (AC_03.02.02). */
export const formatDividerDate = (
	timestamp: number,
	{
		locale,
		todayLabel,
		now = Date.now(),
		timeZone = getBrowserTimeZone(),
	}: {
		locale: string;
		todayLabel: string;
		now?: number;
		timeZone?: string;
	},
): string => {
	if (!isValidTimestamp(timestamp)) return '';
	if (isSameDayInZone(timestamp, now, timeZone)) return todayLabel;

	const isThisYear = isSameYear(
		toZonedTime(timestamp, timeZone),
		toZonedTime(now, timeZone),
	);

	// Intl, not date-fns format: it has month names for every app locale
	return new Intl.DateTimeFormat(toIntlLocale(locale), {
		timeZone,
		month: 'long',
		day: 'numeric',
		...(isThisYear
			? {}
			: {
					year: 'numeric',
				}),
	}).format(timestamp);
};

/**
 * 24h "HH:mm", as in DES-730, in `timeZone` (the browser's by default). Not the shared
 * formatDate 'time' mode: its uk 'p' pattern drops the leading zero ("9:05").
 */
export const formatMessageTime = (
	timestamp: number,
	timeZone: string = getBrowserTimeZone(),
): string =>
	isValidTimestamp(timestamp)
		? formatInTimeZone(timestamp, timeZone, 'HH:mm')
		: '';
