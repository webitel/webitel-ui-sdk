# 3. Typography: the app owns font-family, the library owns sizes

Date: 2026-12-01

## Status

Accepted. PR: [#2125](https://github.com/webitel/webitel-ui-sdk/pull/2125),
branch `refactor/remove-duplicated-font-family`. Motivated by WS-82
(agent-workspace-app switches to Work Sans).

## Context

The library defines typography as `typo-*` classes inside `@layer wt-typography`.
`src/css/main.css` fixes the layer order before anything else loads:

```css
@layer wt-default, base, primevue, wt-typography;
```

`body` (font-family, size, line height) and the `h1`–`h6` / `p` reset live in
`@layer wt-default`.

An app changes typography by redefining the `typo-*` classes in the same
`wt-typography` layer. agent-workspace-app does this in
`src/app/css/typography.css`. Its values differ from the library's, not only
in font:

| class | library | agent-workspace-app |
|---|---|---|
| `typo-body-1` | 14 / 400 / 24 | 12 / 300 / 16 |
| `typo-body-2` | 12 / 400 / 16 | 14 / 300 / 24 |
| `typo-subtitle-1` | 14 / 500 / 24 | 14 / 400 / 20 |
| `typo-subtitle-2` | 12 / 500 / 16 | 16 / 400 / 24 |
| `typo-heading-4` | 16 / 600 / 24 | 20 / 600 / 28 |

Several components and stylesheets declared
`font-family: 'Montserrat', monospace` in unlayered rules (scoped styles or
plain CSS outside any layer). The declarations were copied in during the
SCSS → CSS migration (WTEL-8628), when `@extend %typo-*` placeholders were
inlined into every selector. An unlayered rule always beats a layered one, so
these components stayed in Montserrat while the rest of the library followed
the app.

The obvious fix — delete the unlayered rule and let the `typo-*` class do the
work — was tried in this branch and rejected: with the workspace values above,
chips grew from 12px to 14px, the player timer from 12/16 to 14/24, and the
switcher label from 12px to 16px. Component sizes are part of the component's
design, and the app's `typo-*` values were never meant to resize them.

## Decision

**The app decides the font family. The library decides font size, weight,
line height and text transform.**

### Mechanism

1. A text element in a library component carries a `typo-*` class in the
   template. The class is layered, so it supplies only what nothing else sets:
   in practice, `font-family`.
2. The same element keeps an **unlayered** rule with `font-size`,
   `font-weight`, `line-height`, `text-transform`. Unlayered beats
   `wt-typography`, so the library sizes win over the app's `typo-*` values.
3. The unlayered rule **must not** contain `font-family`.
4. An element with no `typo-*` class inherits `font-family` from `body`.
   An app that wants its font there sets `body { font-family }`, unlayered
   or in a layer above `wt-default`.

The size rule and the class must target **the same element that holds the
text**. A size rule on a parent does nothing when the child has its own
`typo-*` class: the class sets the child's size directly, and the parent's
value is not inherited.

### Applied in this branch

| file | element | rule kept | font from |
|---|---|---|---|
| `wt-switcher.vue` | `.wt-label` (root `<label>` of `wt-label`) | 12 / 500 / 20 | `typo-subtitle-2` on the same `<label>` |
| `time-group.vue` | `.time-group` | 12 / 400 / 16 | `typo-body-2` on the same `div` |
| `recording-indicator.vue` | `.recording-indicator__time` | 14 / 400 / 24 | `typo-body-1` on the same `span` |
| `chip.css` | `.p-chip` | 12 / 400 / 16 | `typo-body-2` on the `wt-chip` root |
| `table-page.css` | `.table-title__title` | 16 / 600 / 24 | `typo-*` on the `h3` if present, else `body` |
| `card-page.css` | `.opened-card-header__title` | 16 / 600 / 24 | `typo-*` on the `h3` if present, else `body` |

Why each size rule stays:

- **`wt-switcher`**: text passed through the `#label` slot without a class sits
  directly in `<label>`. Without the rule it takes the app's `typo-subtitle-2`
  (16px in workspace, e.g. `user-dnd-switcher.vue`).
- **`time-group`, `recording-indicator`**: the text is rendered inside the
  element that carries the class. Without the rule the timer takes the app's
  `typo-body-*`. vidstack's own theme (`:where(.vds-time)`) is not imported,
  so nothing else interferes.
- **`chip.css`**: `wt-chip` carries `typo-body-2`; without the unlayered rule
  every chip takes the app's `typo-body-2` (14 / 300 / 24 in workspace).
- **page titles**: these are public classes that apps put on their own `h3`
  (admin: 73 × `table-title__title`, 50 × `opened-card-header__title`, most
  without a `typo-*` class). Without the rule the `h3` falls back to the
  browser's `1.17em` and the reset's `font-weight: normal`.

Removed in this branch:

- `font-family` from all of the rules above, and from PrimeVue popover and
  tooltip overrides.
- `src/plugins/primevue/theme/components/{tooltip,popover}/*.css`: the
  PrimeVue theme (`tooltip.js`, `popover.js`) already sets their sizes from
  library tokens, in the `primevue` layer, and these elements have no `typo-*`
  class the app could redefine. `popover.js` moved from `Body1` to `Body2` so
  the content stays 12 / 16, as the removed CSS made it.
- The size rule on `.wt-navigation-bar__nav-expansion`: it sat on the
  `button`, while the text is in a child `span` with its own `typo-subtitle-1`,
  so it had no effect.
- Fallback generic family `monospace` → `sans-serif` in `typography.css`
  (styleguide) and `main.css`. Montserrat is a sans-serif; `monospace` only
  showed up when the font failed to load.

## Rejected alternatives

| option | why not |
|---|---|
| Delete the unlayered size rules, rely on `typo-*` | app's `typo-*` values resize library components (see Context) |
| Move page-title rules into `@layer wt-default` | the `typo-*` class on the `h3` would then win and bring the app's sizes |
| Set component sizes in the PrimeVue theme (`*.js`) | the theme is in the `primevue` layer, below `wt-typography`; a `typo-*` class on the element would win |
| Put `font-family: inherit` / CSS variables in every component | a second font mechanism next to `typo-*`; apps would have to override both |

## Consequences

- Apps that do not override typography see no visual change.
- An app that redefines `typo-*` gets its font in every element that carries a
  class. To reach elements without one — PrimeVue tooltip (`.p-tooltip-text`),
  popover content, a bare `<p-chip>` — it also sets `body { font-family }`.
  agent-workspace-app does this in `@layer wt-typography`, which is above
  `wt-default`.
- PrimeVue tooltip and popover mount into `document.body`, so they inherit
  from `body`, not from the activator's container. A `wt-popover` with
  `append-to` pointing elsewhere inherits from that container instead.
- An app that loads no ui-sdk CSS (`dist/ui-sdk.css` or `css/main.css`) has no
  `body` font and no `@font-face` for Montserrat. Tooltip and popover then show
  the browser default; before this change they showed `monospace` for the same
  reason. Such an app is unsupported anyway: it also lacks the reset, the layer
  order and `typo-*`.
- New components follow the same pattern: `typo-*` class plus an unlayered
  size rule on the same element, no `font-family`.

### Known gaps (not fixed here)

Some components carry a `typo-*` class on the text element without an
unlayered size rule, so in an app that redefines `typo-*` they take the app's
sizes:

- `wt-switcher` with the `label` prop: `.wt-switcher__label typo-subtitle-2`
- `wt-tooltip`: `.wt-tooltip__floating typo-body-2`
- `wt-navigation-bar`: `.wt-navigation-bar__nav-expansion-name typo-subtitle-1`
- `wt-label` and other components with `typo-*` in the template

Bringing them under this decision means adding an unlayered size rule to each.
That changes how they look in agent-workspace-app today, so it is a separate
task, to be agreed with design.
