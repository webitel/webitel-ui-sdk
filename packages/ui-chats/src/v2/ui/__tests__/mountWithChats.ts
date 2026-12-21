import { mount } from '@vue/test-utils';
import { messages as uiSdkMessages } from '@webitel/ui-sdk/locale';
import { createI18n } from 'vue-i18n';

import { messages as chatsMessages } from '../../../locale';

// hosts register the ui-sdk locale next to ours; v2 reads its shared words
const messages = Object.fromEntries(
	Object.entries(chatsMessages).map(([locale, chats]) => [
		locale,
		{
			...uiSdkMessages[locale as keyof typeof uiSdkMessages],
			...chats,
		},
	]),
);

export const chatsI18n = () =>
	createI18n({
		legacy: false,
		locale: 'en',
		fallbackLocale: 'en',
		messages,
	});

export const mountWithChats: typeof mount = ((component, options = {}) =>
	mount(component, {
		...options,
		global: {
			...options.global,
			plugins: [
				...(options.global?.plugins ?? []),
				chatsI18n(),
			],
		},
	})) as typeof mount;

export const deferred = <T = void>() => {
	let resolve!: (value: T) => void;
	let reject!: (reason?: unknown) => void;
	const promise = new Promise<T>((res, rej) => {
		resolve = res;
		reject = rej;
	});
	return {
		promise,
		resolve,
		reject,
	};
};
