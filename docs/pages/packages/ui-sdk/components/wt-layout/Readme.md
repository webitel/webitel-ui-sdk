<script setup>
import ExampleLayout from './examples/example-layout.vue';
</script>

# WtLayout

Структурний контейнер сторінки всередині Body [`wt-page`](../wt-page/Readme.md).
Визначає доступну область для контенту, містить один або декілька
[`wt-content-wrapper`](../wt-content-wrapper/Readme.md).

- **Width** — заповнює доступний простір; **Min Width** = 320px.
- **Default Width** — початкова ширина (`defaultWidth`); без неї Layout
  «гумовий».
- **Height** — заповнює контейнер.
- **Border** — 1px тільки зліва, всередині блоку, колір як у Divider (`--p-content-border-color`).
- **Clip Content** — `overflow: hidden`: Layout обрізає контент і сам не
  скролиться. Скролиться область контенту всередині (список, таблиця), scrollbar
  з'являється в ній, у межах відступів Layout. Хедер / action bar над нею
  лишаються на місці (див. приклад нижче).
- **Resizing** — користувач змінює ширину перетягуванням межі (або стрілками
  з фокусом на межі). Ручка розташована всередині Layout, біля краю
  `resizeEdge`. Сусідній Layout з боку `resizeEdge` компенсує зміну:
  `Layout A + Layout B = Available Width`.
- **Visibility** — Layout може бути прихований лише сусіднім Layout (тобто
  його власником через `v-if` / `v-show`); сам себе не приховує. Простір
  автоматично перерозподіляється між видимими Layout.

Скрол контенту під нерухомим хедером:

```vue
<wt-layout>
  <wt-content-wrapper>Header / action bar</wt-content-wrapper>
  <wt-content-wrapper scrollable>Список / таблиця</wt-content-wrapper>
</wt-layout>
```

Проп `scrollable` див. у [`wt-content-wrapper`](../wt-content-wrapper/Readme.md).

## Props

| Prop           | Type                 | Default     | Description                                     |
| -------------- | -------------------- | ----------- | ----------------------------------------------- |
| `defaultWidth` | `number`             | `undefined` | Початкова ширина в px. Без неї — fluid          |
| `resizable`    | `boolean`            | `false`     | Дозволяє змінювати ширину перетягуванням межі   |
| `resizeEdge`   | `'start' \| 'end'`   | `'end'`     | Межа з ручкою; сусід з цього боку компенсує     |
| `density`         | `ComponentDensity`   | від `wt-page`, інакше `'default'` | Режим відступів і радіуса кутів |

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

## Events

| Event    | Payload         | Description                             |
| -------- | --------------- | --------------------------------------- |
| `resize` | `width: number` | Після завершення зміни ширини, в px     |

## CSS variables

| Variable                          | Light                     | Dark                      |
| --------------------------------- | ------------------------- | ------------------------- |
| `--wt-layout-background-color`    | `--p-surface-0`           | `--p-surface-800`         |
| `--wt-layout-border-width`        | `1px`                     | `1px`                     |
| `--wt-layout-border-color`        | `--p-content-border-color` | `--p-content-border-color` |
| `--wt-layout-min-width`           | `320px`                   | `320px`                   |
| `--wt-layout-resizer-width`       | `--spacing-2xs`           | `--spacing-2xs`           |
| `--wt-layout-resizer-line-width`  | `2px`                     | `2px`                     |
| `--wt-layout-resizer-active-color` | `--p-primary-color`      | `--p-primary-color`       |

Відступи і радіус задаються окремо для кожного режиму, `{mode}` = `compact` / `default` / `comfortable`
(значення — у таблиці режимів `density` вище, однакові для light і dark):

| Variable                           | Description   |
| ---------------------------------- | ------------- |
| `--wt-layout-{mode}-border-radius` | Радіус кутів  |
| `--wt-layout-{mode}-padding`       | Padding       |
| `--wt-layout-{mode}-gap`           | Gap           |

## Example Layout

::: raw
<ExampleLayout />
:::

::: details Code
<<< ./examples/example-layout.vue
:::
