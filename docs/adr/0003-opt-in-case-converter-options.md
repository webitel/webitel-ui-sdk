# 3. Case converters: new behaviour is opt-in, defaults stay as they are

Date: 2026-12-01

## Status

Accepted. Shipped in `@webitel/api-services` 26.12.41 (#2131).
Code: `packages/api-services/src/utils/api/caseConverters.ts`, docs:
`docs/pages/packages/api-services/usage/transformers`.

## Context

`@webitel/chat-web-sdk` needed to camelCase socket frames with
`snakeToCamel` and could not, because of three defaults:

- **String items of arrays are converted**, not only keys: a tag
  `vip_customer` becomes `vipCustomer`.
- **`skipKeys` matches at any depth**, so skipping `variables` in one event also
  skips a `variables` key nested anywhere else; there is no way to skip a
  value but still convert its key.
- **`a_b_c` becomes `aB_c`**: the regex `([a-z])_([a-z])` consumes both letters,
  so the next underscore has no letter before it.

Every frontend app calls these converters on every request and response, and
relies on today's output: `camelToSnake` turns a `fields` list in query params
into snake_case field names only because array values are converted.

Options considered:

1. **Fix the defaults.** Silently changes request and response shapes in every
   app.
2. **Replace the string converter with `case-anything`.** It converts strings
   only, so the object walker stays ours; it also splits on digits, lowercases
   and strips punctuation (`ROLE_CLIENT` → `roleClient`, `x-webitel-access` →
   `xWebitelAccess`), changing output for existing callers. A new dependency in
   a package every app ships, for one regex.
3. **Opt-in options**, defaults unchanged.

## Decision

Option 3. `objSnakeToCamel`, `objCamelToSnake`, `objCamelToKebab` and the
`snakeToCamel` / `camelToSnake` transformers take either the old `skipKeys`
array or a `CaseConvertOptions` object:

- `convertArrayValues`: `true` (default), `false` for keys only, or a list of
  keys whose arrays are converted;
- `stopPaths`: dot paths of source keys (array indices left out) whose value is
  copied as-is while the key itself is converted;
- `strictSegments` (`snakeToCamel` only): convert every segment, `a_b_c` →
  `aBC`.

The default behaviour, quirks included, is pinned by tests written before the
change and run against the old code.

## Consequences

- No caller changes output until it passes options.
- The quirks stay the default; new code that wants clean conversion passes
  `{ convertArrayValues: false, strictSegments: true }`.
- Should general-purpose case conversion ever be needed (PascalCase,
  CONSTANT_CASE, acronyms and digits done "properly"), it comes in as a new,
  separate opt-in converter, not as a replacement for the defaults.
