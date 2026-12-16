# 5. New tooltip, popover, context menu and "+N" components for the new Workspace

Date: 2026-12-15

## Status

Accepted. Applies to `WtTooltipNew`, `WtPopoverNew`, `WtContextMenuNew` and
`WtDisplayChipItemsNew`, used by the new Workspace only (WS-194).
Code: `src/components/wt-tooltip-new`, `src/components/wt-popover-new`,
`src/components/wt-context-menu-new`,
`src/components/on-demand/wt-display-chip-items-new`.

## Context

The design system describes Tooltip, Popover, Context Menu and the "+N" chip
counter as rules for every product (Figma, Design System file: the Tooltip,
Popover, Context Menu and Chip documentation frames). The existing components
behave differently:

- `WtTooltip` picks a side automatically (`autoPlacement`), sits 4 px from its
  trigger, has no arrow and no show delay, is rendered next to the trigger and
  can be interactive;
- `WtContextMenu` renders PrimeVue's Popover `unstyled`, so the popover gutter
  token never reaches it: the menu touches its trigger;
- `WtDisplayChipItems` lists the hidden values in a popover or a tooltip, with
  no tooltip on the shown value, no "+99" cap and no menu with actions.

Bringing these components to the rules changes every tooltip, menu and "+N"
in every application at once. The new Workspace needs the rules now; the other
applications cannot be checked within the same work.

Options considered:

1. **Change the existing components.** One set of components, but every
   application changes untested.
2. **Build the rules in the new Workspace itself.** Fast, but the code would
   have to move into the library later anyway, and the workaround lives
   outside the library.
3. **New components in the library, next to the old ones**, used by the new
   Workspace only, as `WtBadgeNew` sits next to `WtBadge`.

## Decision

Option 3. Four components, each named after the one it will replace, with a
`New` suffix:

- **`WtTooltipNew`**: own component on floating-ui. Opens below its trigger,
  8 px away, with an 8 px arrow opposite the trigger's centre; flips up and
  shifts to stay 8 px inside the window. Shows ~300 ms after the cursor enters
  the trigger; hides at once when it leaves, on a click on the trigger, on Esc,
  on scroll and on resize. One tooltip is open at a time, and the next one
  opens without the delay. Not shown on touch screens or on keyboard focus.
  Rendered in `body`, not interactive, `role="tooltip"` with
  `aria-describedby` on the trigger. Colours, padding, radius and the 200 px
  width come from the tooltip tokens (`--p-tooltip-*`). PrimeVue puts them on
  the page only when `v-tooltip` is first used, so the component loads them
  itself, under the directive's own style name.
- **`WtPopoverNew`**: PrimeVue's styled Popover (its position, flip, arrow and
  the `popover.gutter` token), capped at 320 px with body 2 text. The 320 px cap
  is set in the component's CSS, so the `popover.maxWidth` token (500 px) keeps
  applying to `WtPopover`.
- **`WtContextMenuNew`**: built on `WtPopoverNew` without the arrow; options
  are as wide as their content up to 320 px, one line each with an ellipsis,
  with an optional icon shared by all options; an unavailable action is a
  disabled option. The menu draws the text itself: a caller replaces only
  what comes before it (the `option-prefix` slot), so no option can break the
  one-line rule.
- **`WtDisplayChipItemsNew`**: the shown value (cut with an ellipsis, always
  shown whole in a tooltip on hover) and a "+N" chip, capped at "+99", for the
  hidden values the caller passes. With an action on the values the chip shows
  "+ N more" and opens a `WtContextMenuNew` of the hidden values; without one
  it lists them in a tooltip, five lines at most. The text comes from
  `webitelUI.displayChipItems.moreCount`.

The old components stay as they are.

## Consequences

- Two implementations of each overlay live in the library until a follow-up
  task moves the rules into the old components, switches every application to
  them and removes the `New` components.
- The new Workspace mixes both: the components it uses directly are the new
  ones, while tooltips and menus inside other library components (e.g.
  `WtSearchBar`, `WtCopyAction`) stay old until that task.
- The new components have specs but no documentation pages; the pages come
  with the follow-up task, when the components become the main ones.
