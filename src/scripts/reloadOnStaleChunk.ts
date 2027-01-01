// [Claude] Reload on a stale chunk after a new deploy invalidates old asset hashes.
// Vite fires this on any failed lazy chunk/CSS load: routes and async components alike.
// https://vite.dev/guide/build#load-error-handling
// https://webitel.atlassian.net/browse/WTEL-10598

import { watch } from 'vue';

import i18n from '../locale/i18n.js';
import eventBus from './eventBus.js';

const LAST_RELOAD_KEY = 'stale-chunk-reload-at';
const RELOAD_COOLDOWN_MS = 10_000;

const notifyChunkLoadError = () => {
	// [Claude] lib i18n doesn't follow app locale, so take it from storage
	const locale = (localStorage.getItem('lang') ||
		i18n.global.locale.value) as typeof i18n.global.locale.value;
	eventBus.$emit('notification', {
		type: 'error',
		text: i18n.global.t(
			'errorNotifications.chunkLoadError',
			{},
			{
				locale,
			},
		),
	});
};

const reload = () => {
	sessionStorage.setItem(LAST_RELOAD_KEY, String(Date.now()));
	window.location.reload();
};

export type ReloadOnStaleChunkOptions = {
	/**
	 * Whether the page may reload now. While it is `false` the reload waits and
	 * runs once it turns `true`; it is watched, so a store getter works.
	 * E.g. an app with a softphone keeps the page while a call is live.
	 */
	canReload?: () => boolean;
};

export const reloadOnStaleChunk = ({
	canReload = () => true,
}: ReloadOnStaleChunkOptions = {}) => {
	let isReloadPending = false;

	// a deferred reload: the call may have ended with the network, so wait for it too
	const reloadWhenAllowed = () => {
		if (!canReload()) return;
		if (!navigator.onLine) {
			window.addEventListener('online', reloadWhenAllowed, {
				once: true,
			});
			return;
		}
		reload();
	};

	window.addEventListener('vite:preloadError', (event) => {
		// a chunk failed for the network, not a new deploy: a reload would only open the browser's offline page
		// https://webitel.atlassian.net/browse/WS-218
		if (!navigator.onLine) return;

		// [Claude] skip if just reloaded – chunk is really broken, avoid a reload loop
		const lastReloadAt = Number(sessionStorage.getItem(LAST_RELOAD_KEY));
		if (Date.now() - lastReloadAt < RELOAD_COOLDOWN_MS) {
			notifyChunkLoadError();
			return;
		}

		if (!canReload()) {
			if (isReloadPending) return;
			isReloadPending = true;
			watch(canReload, reloadWhenAllowed);
			return;
		}

		event.preventDefault();
		reload();
	});
};
