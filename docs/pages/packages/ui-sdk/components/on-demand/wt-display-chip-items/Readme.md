<script setup>
import Specs from './component-specs.vue';
import ExampleDisplayChipItems from './examples/example-display-chip-items.vue';
import ExampleDisplayChipItemsHover from './examples/example-display-chip-items-hover.vue';
import ExampleDisplayChipItemsSlots from './examples/example-display-chip-items-slots.vue';
</script>

# `wt-display-chip-items.vue`

Shows the first item of a list as text and the rest behind a "+N" chip — for table cells
with several values (teams, queues, groups...). Items are `{ id, name }` objects.

## Specs

<Specs />

## Behavior

| Case                         | What happens                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------- |
| one item                     | only its name, no chip                                                                                        |
| no items                     | `-` in place of the first item, no chip                                                                       |
| item without a `name`        | the first item shows `-`; in the list it is an empty row                                                      |
| `hide-first-item`            | no text, every item goes behind the chip (`+N` counts all of them)                                            |
| `title`                      | rendered before the items as `Title:`                                                                         |
| `trigger="click"` (default)  | the chip opens a `wt-popover` with the list; the `items` slot customizes the rows                             |
| `trigger="hover"`            | the chip shows a `v-tooltip` with the names, one per line, as plain text; the chip is not clickable           |

::: warning Hover mode is plain text
In `trigger="hover"` mode the list is a `v-tooltip`, so the `items` slot is **not used**
and the `activator` slot gets no `toggle`. Use the default click mode when the rows need
markup (avatars, icons, links). See [`v-tooltip`](../../../directives/v-tooltip/Readme.md).
:::

## Example Display Chip Items

::: raw
<ExampleDisplayChipItems />
:::

::: details Code
<<< ./examples/example-display-chip-items.vue
:::

## Example Hover Trigger

::: raw
<ExampleDisplayChipItemsHover />
:::

::: details Code
<<< ./examples/example-display-chip-items-hover.vue
:::

## Example Custom Activator and Items

::: raw
<ExampleDisplayChipItemsSlots />
:::

::: details Code
<<< ./examples/example-display-chip-items-slots.vue
:::
