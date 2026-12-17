import { useI18n } from 'vue-i18n';

const V2_NAMESPACE = '@webitel/ui-chats.v2';

/**
 * `t` scoped to the v2 namespace: `t('composer.placeholder')`.
 * `tShared` reads the @webitel/ui-sdk locale (`reusable.cancel`,
 * `vocabulary.file`), which every host registers for ui-sdk components anyway.
 */
export const useChatsV2I18n = () => {
	const { t, locale } = useI18n();

	return {
		t: (path: string, named: Record<string, unknown> = {}) =>
			t(`${V2_NAMESPACE}.${path}`, named),
		tShared: (path: string, plural = 1) => t(path, plural),
		locale,
	};
};
