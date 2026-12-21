import { useI18n } from 'vue-i18n';

import { toIntlLocale } from '../scripts/toIntlLocale';

const V2_NAMESPACE = '@webitel/ui-chats.v2';

/**
 * A message per CLDR plural category, `{count}` inside; a locale gives only
 * the categories it tells apart, the rest read `other`.
 */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
	other: string;
};

/** `t` scoped to the v2 namespace: `t('composer.placeholder')`. */
export const useChatsV2I18n = () => {
	const { t, te, locale } = useI18n();

	const scoped = (path: string) => `${V2_NAMESPACE}.${path}`;

	return {
		t: (path: string, named: Record<string, unknown> = {}) =>
			t(scoped(path), named),
		/**
		 * The `PluralForms` at `path` for `count`, by `Intl.PluralRules`: hosts
		 * set no vue-i18n plural rules, and its default `|` choice has no
		 * Ukrainian "few" / "many".
		 */
		tPlural: ({ path, count }: { path: string; count: number }) => {
			const category = new Intl.PluralRules(toIntlLocale(locale.value)).select(
				count,
			);
			const form = te(scoped(`${path}.${category}`)) ? category : 'other';
			return t(scoped(`${path}.${form}`), {
				count,
			});
		},
		locale,
	};
};
