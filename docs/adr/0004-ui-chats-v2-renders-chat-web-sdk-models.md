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

## Addendum: the client's perspective

Date: 2026-12-30

The web widget (`@webitel/web-widget-ui`) draws the same history for a site
visitor, a client. Everything above computes the answers for an operator. With
the visitor passed as `selfMemberId`, `getMessageAuthor` and `toMemberChange`
already answer correctly; only two rules are the contact centre's:

- **side**: every operator and bot shares the outgoing side against the client;
  for the client only their own messages are outgoing;
- **ticks**: `getMessageDelivery` with `rule: 'every-client'` never reads a
  client's own message as read; for the client it is the default
  `'any-member'`: read once an operator or a bot read it.

So `ChatThread` / `ChatHistory` take `perspective: 'contact-centre' | 'client'`,
`'contact-centre'` by default, and pick the rule by it. The rules stay in the
SDK and the input stays `ChatMessage` plus the thread: a message carries facts,
the same for everyone, while who is looking is the history's, not the
message's. Rejected: messages carrying their own `author` / `delivery` /
`memberChange`, worked out by the consumer, which made the input follow one
consumer's shape.

`thread` narrows to what v2 reads (`id`, `members`, `readStates`) and takes
read-only `members`, so a consumer can pass a thread put together from a
timeline; a `ThreadModel` still fits. Workspace passes nothing new.

