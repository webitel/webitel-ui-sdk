import i18n from '../../../locale/i18n';

export const getLocale = () =>
	(localStorage.getItem('lang') ||
		i18n.global.locale.value) as typeof i18n.global.locale.value;
