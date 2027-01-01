# 6. Select labels end with a no-break space

Date: 2026-12-22

## Status

Accepted. Applies to the label of `wt-single-select` and of `wt-multi-select`
in its comma view (`src/components/wt-single-select/wt-single-select.vue`,
`src/components/wt-multi-select/wt-multi-select.vue`). In place since
`a6c9b5db5` (2026-07-06), written down during WTEL-11007.

## Context

Both selects draw their label through PrimeVue's `#value` slot: the selected
label, or the placeholder while nothing is selected. A label span with no text
has no line box, so the select loses height and the field jumps when the value
or placeholder is empty.

PrimeVue's own `Select` avoids this the same way: without a value or a
placeholder its default label is a no-break space (`\xa0`). Replacing that
label with a slot drops it.

Options considered:

1. **A trailing `&nbsp;` in the label span.** The span always has a line box,
   whatever the text, at any size or density.
2. **A `min-height` on `.p-select-label` / `.p-multiselect-label`.** Has to
   match the label's line height for every size and density, and change
   whenever those tokens do.

## Decision

Option 1. The value and placeholder spans end with `&nbsp;`:
`{{ label || placeholder }}&nbsp;`.

## Consequences

- The space is part of the rendered text only. Tooltips bind the label or the
  placeholder directly, so they never show it.
- Selecting and copying the value of `wt-single-select` (its label allows text
  selection) copies the trailing no-break space too.
- A custom `#value` slot replaces the span and the space with it; the slot's
  content has to keep the height itself.
- New select-like components that draw their own label through a slot follow
  the same rule.
