<script setup>
import ExamplePage from './examples/example-page.vue';
</script>

# WtPage

Верхній структурний рівень інтерфейсу: визначає компоновку сторінки та
об'єднує один або декілька [`wt-layout`](../wt-layout/Readme.md) в єдиний
робочий простір.

```
Page
├── Header
└── Body
    └── Layout
        └── Content Wrapper
            └── Content
```

- Займає 100% ширини та висоти контейнера.
- Body розподіляє доступну ширину між Layout; при зміні розміру вікна простір
  перерозподіляється, мінімальні обмеження Layout лишаються активними.
- Не містить безпосередньо контентних компонентів, бізнес-логіки чи
  візуального оформлення — лише Layout.

## Props

| Prop              | Description                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| `navigationRail`  | `{ topItems?, bottomItems?, activeItemId? }`: конфіг [`wt-navigation-rail`](../wt-navigation-rail/Readme.md) |
| `density`            | `ComponentDensity` (`compact` / `default` / `comfortable`), за замовчуванням `ComponentDensity.DEFAULT`: режим відступів page та body; успадковують вкладені `wt-layout` і `wt-content-wrapper` |

Успадкування `density`: компонент бере власний проп, інакше — `density` найближчого
батька (`wt-page` → `wt-layout` → `wt-content-wrapper`), інакше — `default`.
Достатньо задати `density` один раз на `wt-page`; `wt-layout` чи `wt-content-wrapper`
можуть перевизначити його для себе та своїх дочірніх елементів.

Режими `density`:

| Mode          | Page padding / gap | Body padding / gap            |
| ------------- | ------------------ | ----------------------------- |
| `compact`     | `0` / `0`          | `0` / `0`                     |
| `default`     | `0` / `0`          | `--spacing-xs` / `--spacing-xs` |
| `comfortable` | `0` / `0`          | `--spacing-sm` / `--spacing-sm` |

Навігаційна панель відображається зліва від body, під `header`. Вона з'являється,
лише якщо хоча б один зі списків `topItems` / `bottomItems` не порожній; без пропа
або з порожніми списками не рендериться.

## Events

| Event               | Description                                       |
| ------------------- | ------------------------------------------------- |
| `navigation-select` | Клік по доступній кнопці панелі, payload: item     |

## Slots

| Slot      | Description                             |
| --------- | --------------------------------------- |
| `header`  | Шапка сторінки (напр. `wt-app-header`)  |
| `default` | Body: один або декілька `wt-layout`     |

## CSS variables

| Variable                          | Light                   | Dark                     |
| --------------------------------- | ----------------------- | ------------------------ |
| `--wt-page-background-color`      | `--p-surface-50`        | `--p-surface-850`        |
| `--wt-page-body-background-color` | `transparent`           | `transparent`            |

Відступи задаються окремо для кожного режиму, `{mode}` = `compact` / `default` / `comfortable`
(значення — у таблиці режимів `density` вище, однакові для light і dark):

| Variable                          | Description         |
| --------------------------------- | ------------------- |
| `--wt-page-{mode}-padding`        | Padding page        |
| `--wt-page-{mode}-gap`            | Gap page            |
| `--wt-page-{mode}-body-padding`   | Padding body        |
| `--wt-page-{mode}-body-gap`       | Gap body            |

## Example Page

::: raw
<ExamplePage />
:::

::: details Code
<<< ./examples/example-page.vue
:::
