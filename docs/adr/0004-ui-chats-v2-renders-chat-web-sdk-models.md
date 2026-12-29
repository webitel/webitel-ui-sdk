# 4. ui-chats v2 renders chat-web-sdk models directly

Date: 2026-12-10

## Status

Accepted. Applies to `@webitel/ui-chats/v2` only; v1 (`@webitel/ui-chats/ui`)
keeps its own input contract and adapter
([data boundary](../pages/packages/ui-chats/architecture/data-boundary.md)).
Code: `packages/ui-chats/src/v2`, usage: `docs/pages/packages/ui-chats/v2`.

## Context

v2 draws the message history and the composer of the active chat in the new
Workspace (WS-50, Figma DES-730). To show delivery ticks, system notices and
authors it needs exactly what the backend models already carry: `members`,
read horizons (`deliveredUpToSeq` / `readUpToSeq`), `seq`, `system`,
`images` / `documents`. A contract of its own would mirror these fields 1:1,
and an adapter would only copy them across.

`chat-web-sdk` gives one message shape for history (REST) and the socket:
`ChatMessage`. `seq` and `createdAt` are numbers, `type` is a string, `sender`
is a peer; it also carries what a thread timeline keeps: reactions, the
`deleted` tombstone, `editedAt`, and the client-side `status` (`sending` /
`failed`). Next to it the SDK exports pure functions over that shape:
`getMessageDelivery` (who received and read a message), `getMessageAuthor`
(whose message it is) and `toMemberChange` (which member a system notice is
about).

Options considered:

1. **A v2 contract of its own plus an adapter**, as v1 does. Mirror types
   with no new information, synced twice on every backend change; the UI
   still has to know what `readStates` and `seq` mean to show a status.
2. **Types straight from `@webitel/api-services/gen/models`.** The SDK is the
   official entry point for these models and narrows them (`ThreadModel`
   makes `id` required); orval names do not belong in the UI.
3. **chat-web-sdk models and functions as the input.**

## Decision

Option 3. `ChatThread` / `ChatHistory` take:

- `messages: readonly ChatMessage[]`, oldest first: a thread timeline's
  `snapshot.messages`, or REST messages through `toChatMessage`;
- `thread: ThreadModel`, whose `members` name the authors and tell the client
  from the contact centre;
- `readStates` (optional): members' read horizons by member id, as a timeline
  keeps them (`snapshot.readStates`); without it v2 reads `thread.readStates`,
  e.g. for a closed chat;
- `selfMemberId`: the thread member operating the UI.

Chat rules come from the SDK, with its opt-in Webitel workspace rules
(chat-web-sdk ADR 11); v2 keeps none of its own:

- **own message**: `getMessageAuthor` with `toMessageOwner({ selfMemberId,
  members })`, so an operator re-added under a new member id still owns their
  messages; a message this client is still sending (no `sender`) is theirs;
- **operator or client**: `isContactCentreMember` (operators and bots) and
  `isInternalThread` (no client in the thread);
- **ticks**: `getMessageDelivery` with `rule: 'every-client'`: read once every
  client read the message, the contact centre's own positions aside;
  `sending` / `failed` come from the message;
- **read positions without a timeline**: `toReadStates(thread)`;
- **system notices**: `type === 'system'`; `toMemberChange` names the member a
  notice is about, with their contact.

v2 decides only how things look:

- the side a message sits on: the operator's own, plus, with a client in the
  thread, every operator and bot;
- whether ticks show: only on the operator's own messages, not on deleted ones
  or notices;
- notice text and tone by `system.type`, the **edited** mark from `editedAt`,
  day dividers and times in the operator's time zone, how attachments render.

The UI never calls methods of SDK class instances (`IThread`, `IMessage`):
behaviour stays out of the presentation layer, as in v1.

## Consequences

- `@webitel/chat-web-sdk` is a runtime dependency of `./v2`, declared as an
  optional peer (`~0.0.27`) because peers apply to the whole package and v1
  does not need the SDK.
- Changes to the SDK's models reach v2 templates directly, and a v2 release is
  tied to an SDK version (semver, outside the CalVer lockstep).
- `ChatImage` reads optional `width` / `height`; an image without them reserves
  a square box until it loads.
- Test fixtures are plain `ChatMessage` / `ThreadModel` objects, no factories
  with transport config.

## Addendum: messages that carry their own answers

Date: 2026-12-29

The web widget (`@webitel/web-widget-ui`) draws the same history for a site
visitor. Its core (`@webitel/web-widget-core`) keeps the thread's members,
the visitor's member id and the read positions to itself and hands out
messages that already carry the answers above, worked out from the visitor's
side: `author` (`getMessageAuthor`), `delivery` (`getMessageDelivery` with the
default `'any-member'` rule) and `memberChange` (`toMemberChange`, without
member changes about bots and the visitor). It has no `thread` or
`selfMemberId` to give, and v2's own answers would be the operator's.

So a message may carry them (`ChatHistoryMessage`: `ChatMessage` plus an
optional `author`, `delivery`, `memberChange`), and `ChatThread` /
`ChatHistory` take either `thread` with `selfMemberId`, as before, or a
`threadId` alone. The input stays chat-web-sdk's `ChatMessage`, and the
answers are still the SDK's; only who computes them moves.

- Each field present wins: `author` for the own / bot message, `delivery` for
  the ticks (shown when `mine`), `memberChange` for the member a notice names.
  "Present" means not `undefined`.
- Without a field, v2 computes it as above when it has `thread` and
  `selfMemberId`; without them, a message is not the operator's own, has no
  ticks, and a notice names its sender.
- Side: the rule above with a thread, `author === 'self'` without one.
- `threadId` keys the scroll state and the composer when there is no `thread`.
  The props type requires one of the two, so two chats never share a key.

Workspace passes `thread` and `selfMemberId` and no precomputed fields, so
nothing it shows changes.
