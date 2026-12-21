<script setup>
import ExampleTooltip from './examples/example-tooltip.vue';
import ExampleTooltipPlacements from './examples/example-tooltip-placements.vue';
import ExampleTooltipDisabledElement from './examples/example-tooltip-disabled-element.vue';
import ExampleTooltipOptions from './examples/example-tooltip-options.vue';
import ExampleTooltipTruncated from './examples/example-tooltip-truncated.vue';
</script>

# `v-tooltip`

PrimeVue [Tooltip](https://primevue.org/tooltip/) directive, registered globally by the ui-sdk plugin.

## Value

A string, or an object:

| Field     | Default | Description                                                  |
|-----------|---------|--------------------------------------------------------------|
| value     |         | Text                                                         |
| disabled  | false   | Don't show                                                   |
| class     |         | Class on the tooltip element, style it with non-scoped CSS   |
| showDelay | 0       | ms before showing                                            |
| hideDelay | 0       | ms before hiding                                             |
| autoHide  | true    | `false` keeps it open while hovering the tooltip itself      |
| escape    | true    | `false` renders HTML — never with user text                  |

- empty or whitespace-only text shows nothing — no `v-if` needed;
- numbers are ignored — use `String(count)`;
- `\n` breaks the line; width is capped at 200px.

::: raw
<ExampleTooltipOptions />
:::

::: details Code
<<< ./examples/example-tooltip-options.vue
:::

## Usage

```vue
<wt-icon-btn v-tooltip="t('reusable.delete')" icon="bucket" />
<wt-avatar v-tooltip.top="authorName" />
<span v-tooltip="{ value: failure.message, disabled: !failure.message }">...</span>
```

::: raw
<ExampleTooltip />
:::

::: details Code
<<< ./examples/example-tooltip.vue
:::

## Placement and triggers

`.right` (default), `.top`, `.bottom`, `.left` — flips only when there's no room; no "auto" and no
`-start`/`-end`. `.focus` shows on focus instead of hover. No click or touch trigger.

::: raw
<ExampleTooltipPlacements />
:::

::: details Code
<<< ./examples/example-tooltip-placements.vue
:::

## Disabled or loading elements

No tooltip on a disabled or loading control — turn it off with the same condition:

```vue
<wt-icon-btn
  v-tooltip="{ value: t('extensionsLeft', { count }), disabled: !canRenew }"
  :disabled="!canRenew"
/>
```

A disabled `wt-button` still gets hover, so without `disabled` its tooltip would show.

::: raw
<ExampleTooltipDisabledElement />
:::

::: details Code
<<< ./examples/example-tooltip-disabled-element.vue
:::

## Only when the text is truncated

`wt-input-text`, `wt-input-number`, `wt-password` (placeholder only) and the selects already show their full
value or placeholder this way. For your own elements use `useOverflowTooltip` — the text must really be cut
(`overflow: hidden`, `text-overflow: ellipsis`, `white-space: nowrap`).

```js
const { overflowTooltip, checkOverflow } = useOverflowTooltip(() => name, (el) => el);
// <span v-tooltip="overflowTooltip" @pointerenter="checkOverflow">{{ name }}</span>
```

::: raw
<ExampleTooltipTruncated />
:::

::: details Code
<<< ./examples/example-tooltip-truncated.vue
:::

## Good to know

- **Text only** — for components, links or buttons inside, use [`wt-popover`](../../components/wt-popover/Readme.md).
- **On a component** it binds to the root element, so the component needs a single root.
- **Rendered in `<body>`** — not clipped by `overflow`, shows above table headers and popups;
  scoped styles don't reach it.
- **Hides** on mouseleave, click on the element, `Escape`, scroll, resize, and when the element unmounts.
- **Text is read when it opens** — a value changed while it's open shows on the next hover.
