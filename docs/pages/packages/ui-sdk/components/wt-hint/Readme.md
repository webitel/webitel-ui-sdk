<script setup>
import ExampleHint from './examples/example-hint.vue';
</script>

# WtHint

## Props

| Prop      | Type   | Default | Code                                       | Description                                                                                                       |
| --------- | ------ | ------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| text      | String |         | `<wt-hint :text="hint" />`                 | Tooltip text, shown with the `v-tooltip` directive                                                                |
| iconColor | String | 'info'  | `<wt-hint :text="hint" icon-color="info" />` | Prop for hint icon color. iconColor prop value can be the same as the color props values in the wt-icon component |

## Example Hint

::: raw
<ExampleHint/>
:::

::: details Code
<<< ./examples/example-hint.vue
:::
