<script setup>
import ExampleContentWrapper from './examples/example-content-wrapper.vue';
import ExampleScrollableContentWrapper from './examples/example-scrollable-content-wrapper.vue';
</script>

# WtContentWrapper

Базовий структурний контейнер всередині [`wt-layout`](../wt-layout/Readme.md)
для розміщення контенту: обмежує ширину, керує внутрішніми відступами та
вирівнюванням. Не містить бізнес-логіки та може включати будь-які
UI-компоненти або їх групи (секції, форми, таблиці, списки, картки...).

- **Width** — успадковує правила ширини від Layout.
- **Height** — Hug Content: росте відповідно до висоти вмісту. З `scrollable`
  — Fill: займає решту висоти Layout і скролить свій вміст; сусідні wrapper-и
  (хедер, action bar) лишаються на місці.

## Props

| Prop    | Type                              | Default  | Description                     |
| ------- | --------------------------------- | -------- | ------------------------------- |
| `align` | `'left' \| 'center' \| 'stretch'` | `'left'` | Горизонтальне вирівнювання      |
| `density` | `ComponentDensity`              | від `wt-layout` / `wt-page`, інакше `'default'` | Режим відступів і радіуса кутів |
| `scrollable` | `boolean`                    | `false`  | Займає решту висоти Layout і скролить вміст (`overflow: auto`) |

Успадкування `density`: компонент бере власний проп, інакше — `density` найближчого
батька (`wt-page` → `wt-layout` → `wt-content-wrapper`), інакше — `default`.
Достатньо задати `density` один раз на `wt-page`; `wt-layout` чи `wt-content-wrapper`
можуть перевизначити його для себе та своїх дочірніх елементів.

Режими `density` (`ComponentDensity`):

| Mode          | Border radius            | Padding / gap                     |
| ------------- | ------------------------ | --------------------------------- |
| `compact`     | `--p-border-radius-none` | `--spacing-3xs` / `--spacing-3xs` |
| `default`     | `--p-border-radius-lg`   | `--spacing-2xs` / `--spacing-2xs` |
| `comfortable` | `--p-border-radius-xl`   | `--spacing-xs` / `--spacing-xs`   |

## CSS variables

| Variable                                 | Light                  | Dark                   |
| ---------------------------------------- | ---------------------- | ---------------------- |
| `--wt-content-wrapper-background-color`  | `--p-surface-0`        | `--p-surface-800`      |

Відступи і радіус задаються окремо для кожного режиму, `{mode}` = `compact` / `default` / `comfortable`
(значення — у таблиці режимів `density` вище, однакові для light і dark):

| Variable                                    | Description   |
| ------------------------------------------- | ------------- |
| `--wt-content-wrapper-{mode}-border-radius` | Радіус кутів  |
| `--wt-content-wrapper-{mode}-padding`       | Padding       |
| `--wt-content-wrapper-{mode}-gap`           | Gap           |

## Example Content Wrapper

::: raw
<ExampleContentWrapper />
:::

::: details Code
<<< ./examples/example-content-wrapper.vue
:::

## Example Scrollable Content Wrapper

::: raw
<ExampleScrollableContentWrapper />
:::

::: details Code
<<< ./examples/example-scrollable-content-wrapper.vue
:::
