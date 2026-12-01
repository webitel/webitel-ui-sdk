<script setup>
import ExampleActionBarNew from './examples/example-action-bar-new.vue';
import ExampleActionBarNewTable from './examples/example-action-bar-new-table.vue';
</script>

# `wt-action-bar-new.vue`

> [!WARNING]
> Draft (DES-804). Open design questions: max tab width, search close behaviour, input height 34 vs 32.
> Spec: [Action Bar (Confluence)](https://webitel.atlassian.net/wiki/spaces/Design/pages/2132115531/Action+Bar).

New Action Bar: tabs of the layout + actions of the current tab in one row.
Replaces `<h3>` title + `wt-tabs` + `wt-action-bar`.

## How it works

The bar is a container: **start zone** (tabs **or** title, never both) + **actions**.
Like the old `wt-action-bar`, it knows nothing about specific actions: actions are a usual template.

- **Tabs** — `tabs` / `current` props + `change` event, same shape as `wt-tabs` (chip «+N» lives there).
- **Title** — `title` prop (e.g. a table name), shown only when there are no tabs.
- **Actions** — any components: `wt-icon-action`, `wt-badge` + `wt-icon-action`, `wt-upload-file-icon-btn`,
  `wt-table-column-select`, `wt-search-bar`, your own.
  - Page with tabs: the page calls `provideActionBarNew()`, each tab wraps its actions in
    `<wt-action-bar-new-actions>` — they are teleported into the bar and disappear with the tab.
  - Table / single component that renders the bar itself: put actions into the `#actions` slot.

```vue
<!-- page with tabs -->
<script setup>
provideActionBarNew();
</script>

<template>
  <wt-action-bar-new :tabs="tabs" :current="currentTab" @change="changeTab" />
  <router-view />
</template>
```

```vue
<!-- tab -->
<template>
  <wt-action-bar-new-actions>
    <wt-search-bar collapsible size="sm" :value="search" @input="search = $event" />
    <wt-table-column-select :headers="headers" @change="updateShownHeaders" />
    <wt-badge :hidden="!hasFilters">
      <wt-icon-action action="filters" @click="toggleFilters" />
    </wt-badge>
    <wt-upload-file-icon-btn accept=".csv" @change="processCsv" />
    <wt-icon-action action="refresh" @click="loadDataList" />
  </wt-action-bar-new-actions>

  <wt-table ... />
</template>
```

```vue
<!-- table -->
<wt-action-bar-new :title="t('objects.agents', 2)">
  <template #actions>
    <wt-icon-action action="refresh" @click="loadDataList" />
  </template>
</wt-action-bar-new>
```

## Actions order

Order does **not** depend on the template: the bar sets CSS `order` on every item of the actions block.

- An item is an action when it (or something inside it, e.g. `wt-badge > wt-icon-action`) has `data-action="<IconAction>"`.
  `wt-icon-action`, `wt-upload-file-icon-btn` and `wt-table-column-select` set it themselves.
- Actions follow `tableActionsOrder` — the same order as in the old `wt-action-bar`.
- Items without `data-action` (search, switchers, custom) go **first**, in template order — like in the old bar.
- A custom component that should stand in an action's place: add `data-action`, e.g.
  `<my-upload data-action="upload" />`.

::: details Code
<<< ../../../../../../src/components/wt-action-bar-new/useActionBarNewOrder.ts
:::

## `wt-action-bar-new` props / events / slots

| Prop | Type | Description |
| --- | --- | --- |
| `tabs` | `ActionBarNewTab[]` | `{ value, text, icon?, badge?, disabled? }` — same shape as `wt-tabs` |
| `current` | `ActionBarNewTab` | active tab |
| `title` | `string` | title in the start zone; ignored when `tabs` are given |

| Event | Payload |
| --- | --- |
| `change` | `ActionBarNewTab` |

| Slot | Description |
| --- | --- |
| `actions` | actions of a component that renders the bar itself (table) |

## `wt-action-bar-new-actions`

No props. Slot content is teleported into the actions block of the bar found via `provideActionBarNew()`.
Without the provider it renders nothing.

## Example: page with tabs

::: raw
<ExampleActionBarNew />
:::

::: details Code
<<< ./examples/example-action-bar-new.vue
:::

## Example: table (title + #actions slot, no tabs)

::: raw
<ExampleActionBarNewTable />
:::

::: details Code
<<< ./examples/example-action-bar-new-table.vue
:::

## Adaptive behaviour

No breakpoints — depends only on content and available width (resize the example above):

1. Everything fits → all tabs in one row.
2. Actions (or expanded search) collide with tabs → tabs that do not fit go into chip «+N»;
   click opens a menu with hidden tabs (text only). The active tab is never hidden — it takes the place of the last visible tab.
3. Not even 1 tab + chip fits next to actions → actions move to the next row, tabs get the whole first row.
4. Actions wider than a row wrap by themselves.

Stage 2 is `fitTabs` in `tabsFit.ts`. Stages 3–4 are plain CSS `flex-wrap`: the tabs get `min-width` = active tab + chip
(`getTabsMinWidth`), the title does not shrink, so when that minimum does not fit next to the actions, the browser moves the actions to the next row.

## Search

`wt-search-bar` with `collapsible` + `size="sm"` (`dynamic-filter-search` passes them through):

- collapsed: 32×32 search button;
- click → expands to a 250px input and focuses it; colliding tabs go to chip «+N»;
- blur or `Escape` with an empty value → collapses back, tabs return;
- while there is a value, the input stays expanded so an active search is always visible.

Put it first in the template: items without `data-action` keep template order and go before actions.
