import PrimeVue, { type PrimeVueConfiguration } from 'primevue/config';
import type { App, Component, Directive } from 'vue';
import { fillIconsRepository } from './assets/icons';
import {
	EVENT_BUS_INJECTION_KEY,
	type EventBus,
} from './composables/useEventBus/useEventBus';
import type { IconName } from './enums/IconName/IconName';
import {
	createPrimevueOptions,
	withCompatMode,
} from './plugins/primevue/primevue.options';

// [Claude] Lean alternative to the default plugin (src/install.ts) for bundles where size matters, such as the web widget. The default plugin registers every component and directive and pulls in fonts, global CSS, vidstack and all PrimeVue locales; this one only sets PrimeVue up with the Webitel theme and registers what the app passes in. Global CSS stays the app's job.
export type WebitelUiLeanInstallOptions = {
	/** ui-sdk components the app renders directly, under their global names (`WtButton`, …). Components that import their own children (e.g. `WtButton`) need nothing else; older ones still render some children by global name, which then have to be passed too — Vue warns in dev about any that are missing. */
	components?: Record<string, Component>;
	/** PrimeVue components under the names ui-sdk templates use (`PButton`, `PPopover`, …). */
	primevueComponents?: Record<string, Component>;
	directives?: Record<string, Directive>;
	/** ui-sdk icons the app renders, by the name wt-icon takes: `{ close: closeSvg }`, the SVG imported as text (`@webitel/ui-sdk/icons/sprite/close.svg?raw`). Only these reach the bundle; the default install registers all of them instead. */
	icons?: Partial<Record<IconName, string>>;
	/** PrimeVue's built-in texts for one language, e.g. `en` from `primelocale/js/en.js`. */
	locale?: PrimeVueConfiguration['locale'];
	eventBus?: EventBus;
};

export type WebitelUiLeanPlugin = {
	install(app: App, options?: WebitelUiLeanInstallOptions): void;
};

const plugin: WebitelUiLeanPlugin = {
	install(
		app,
		{
			components = {},
			primevueComponents = {},
			directives = {},
			icons = {},
			locale,
			eventBus,
		} = {},
	) {
		app.use(
			PrimeVue,
			createPrimevueOptions({
				locale,
			}),
		);
		Object.entries(primevueComponents).forEach(([name, component]) => {
			app.component(name, withCompatMode(component));
		});
		Object.entries(components).forEach(([name, component]) => {
			app.component(name, component);
		});
		Object.entries(directives).forEach(([name, directive]) => {
			app.directive(name, directive);
		});
		fillIconsRepository({
			icons: Object.entries(icons).map(([iconName, svg]) => ({
				iconName,
				svg,
			})),
		});
		if (eventBus) {
			app.provide(EVENT_BUS_INJECTION_KEY, eventBus);
		}
	},
};

export default plugin;
