# Tech debt

Stand-ins that must not reach production as they are: a design asset that is
missing, a backend contract nobody has confirmed, a draft translation. Each
entry has a marker in the code, `TODO(<issue>)`, so you can find every site:

```bash
git grep -n "TODO(WS-"
```

Add the entry here and the marker in the code in the same commit. Remove both
when the debt is paid.

## ui-chats

| Issue | What stands in | Where | Unblocked by |
|---|---|---|---|
| [WS-145](https://webitel.atlassian.net/browse/WS-145) | `history` icon for the `sending` status; the design (DES-782, DS `5437-11711`) has `clock` | `packages/ui-chats/src/v2/ui/chat-history/components/message-status.vue` | `clock` in the `@webitel/ui-sdk` icon set |
| [WS-143](https://webitel.atlassian.net/browse/WS-143) | `docs` / `table` / `preview-tag-*` icons on file cards; the design (`File icon` set, Figma `16340:4103`) has a coloured icon per extension | `packages/ui-chats/src/v2/scripts/attachments.ts` (`getFileIconName`) | the per-extension file icons in the `@webitel/ui-sdk` icon set |
| [WS-145](https://webitel.atlassian.net/browse/WS-145) | `docs` icon tinted red for a file that was not sent; the design (File `type=Error`) has a red blocked-file icon | `packages/ui-chats/src/v2/ui/chat-history/components/message-attachments.vue` | the blocked-file icon in the `@webitel/ui-sdk` icon set |
| [WS-218](https://webitel.atlassian.net/browse/WS-218) | `thread_started` / `thread_accepted` / `thread_closed` system notices the backend may never send | `packages/ui-chats/src/v2/scripts/resolveSystemNotice.ts` (`SYSTEM_NOTICES`) | backend answer to question 3 |
| [WS-218](https://webitel.atlassian.net/browse/WS-218) | a member who left the thread is not named in its notice: the metadata holds member ids only | `packages/ui-chats/src/v2/scripts/resolveSystemNotice.ts` (`findActor`) | backend answer to question 2 |
| [WS-218](https://webitel.atlassian.net/browse/WS-218) | v1 "edited" read from `revisionCount`, since REST sends `editedAt` on every message | `packages/ui-chats/src/adapters/chat-web-sdk/toChatMessage.ts` (`isEdited`) | backend answer to question 4 |
