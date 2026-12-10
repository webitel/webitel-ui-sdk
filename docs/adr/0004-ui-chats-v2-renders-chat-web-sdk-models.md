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

v2 derives the rest with the SDK's functions instead of its own copies:

- **own message**: `getMessageAuthor` against the operator's contact
  (sub + iss), so an operator re-added under a new member id still owns their
  messages; a message this client is still sending (no `sender`) is theirs;
- **ticks**: `getMessageDelivery` says who received and read a message; v2
  shows "read" only when **every** client has read it, and contact-centre
  horizons do not count; `sending` / `failed` come from the message;
- **system notices**: `toMemberChange` names the member a notice is about; a
  message is a system notice when its `type` is `system` or it has a `system`
  part (REST history may lack the type number);
- **edited** mark from `editedAt`.

The UI never calls methods of SDK class instances (`IThread`, `IMessage`):
behaviour stays out of the presentation layer, as in v1.

## Consequences

- `@webitel/chat-web-sdk` is a runtime dependency of `./v2`, declared as an
  optional peer (`~0.0.25`) because peers apply to the whole package and v1
  does not need the SDK.
- Changes to the SDK's models reach v2 templates directly, and a v2 release is
  tied to an SDK version (semver, outside the CalVer lockstep).
- `ChatImage` reads optional `width` / `height`; an image without them reserves
  a square box until it loads.
- Test fixtures are plain `ChatMessage` / `ThreadModel` objects, no factories
  with transport config.
