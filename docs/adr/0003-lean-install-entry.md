# 3. Lean install entry: `@webitel/ui-sdk/lean` sets up PrimeVue and registers only what the app passes in

Date: 2026-11-26

## Status

Accepted. Task: [WEB-25](https://webitel.atlassian.net/browse/WEB-25).
Entry: `src/install.lean.ts`, shared PrimeVue options: `src/plugins/primevue/primevue.options.ts`,
docs: `docs/pages/packages/ui-sdk/plugins/lean-install.md`.

## Context

The new web chat widget (`@webitel/web-widget-ui`, WEB-22) runs on customers'
sites and loads on every page, for every visitor. It uses about ten ui-sdk
components and has a size budget of 350 KB gzip on page load.

The default plugin (`src/install.ts`, `app.use(WebitelUi, …)`) is built for
full apps. Installing it pulls in:

- all ~95 components and every directive, registered globally;
- `vidstack/bundle` (video and audio players);
- fonts (`@webitel/styleguide/fonts`) and the global CSS;
- every PrimeVue locale (`primelocale`'s `all`);
- the PrimeVue setup with the Webitel theme, reachable only through this plugin.

Measured in a throwaway widget build, the default plugin put 661 KB gzip of JS
on the page before anything rendered. A bundler can't drop the unused parts,
because the plugin registers everything at install time.

Constraints:

- **Existing apps must not change.** Admin, Workspace, CRM and the rest keep
  installing the default plugin and must see no difference.
- **The same theme.** Components in the widget must look the same as in the
  apps: same preset, dark-mode class and cascade-layer order.
- **No new copy of component code.** The widget imports components from
  `@webitel/ui-sdk/components/…` sources, as already exported.

Options compared:

| option | why not |
|---|---|
| default plugin in the widget | ~661 KB gzip on page load, about twice the widget's whole budget |
| widget copies the PrimeVue setup (theme, layers) | the theme drifts from ui-sdk on the next change |
| a flag on the default plugin (`{ lean: true }`) | the plugin file still imports everything statically, so the bundle doesn't shrink |
| make the default plugin tree-shakable | a breaking change for every app that relies on global registration |

## Decision

**A second entry, `@webitel/ui-sdk/lean`, sets PrimeVue up with the Webitel
theme and registers only the components, PrimeVue components and directives the
app passes in. It imports nothing else.**

```ts
app.use(WebitelUiLean, {
	components: { WtButton, WtLoader },
	primevueComponents: { PButton },
	directives: { tooltip: Tooltip },
	locale: en, // one PrimeVue locale, e.g. from 'primelocale/js/en.js'
	eventBus, // optional, as in the default plugin
});
```

- `createPrimevueOptions({ locale })` and `withCompatMode()` moved from
  `primevue.plugin.js` to `primevue.options.ts`. Both the default plugin and the
  lean entry use them, so the theme has one source.
- `package.json` exports `./lean` and lists `src/install.lean.ts` in `files`.
- Global CSS, fonts and icons stay the app's job.

## Consequences

- **The default plugin behaves as before**; only where its PrimeVue options come
  from changed.
- **Components import their own children.** A lean app registers only the
  components it renders directly; the bundler pulls in the rest. Many ui-sdk
  components still render children by global name (as `wt-button` did with
  `wt-loader` and `p-button`); for those the app has to register the children
  too, and Vue warns in dev about any it misses. They move to explicit imports
  as lean apps start using them; `wt-button` and `wt-badge` already have.
  A dependency map inside the lean entry was rejected: it would make the bundler
  pull in every component again.
- **Icons come from the install entries.** The icon repository no longer fills
  itself: the default plugin registers every icon, the lean entry only the
  ones passed in `icons`, so a lean bundle carries just those SVGs. Both copies
  of the repository (`dist` and `src`) share one store on `globalThis`, and
  icons are sanitized when `wt-icon` reads them.
- **The app brings its own global CSS and fonts.** The widget, for example,
  adopts ui-sdk's CSS into its shadow root and ships its own fonts.

## Enforcement

- A component renders its children through imports, not global names, so it
  works in lean apps without extra registration.
- The theme for both entries comes from `createPrimevueOptions()` only; a theme
  change goes into `primevue.options.ts`, not into either entry.
- New global setup in the default plugin (a plugin, a provide) needs a decision
  for the lean entry too: either an option there or a note in its docs page.
