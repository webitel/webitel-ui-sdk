# ui-chats v2

Історія повідомлень і поле введення активного чату для нового Workspace
([WS-50](https://webitel.atlassian.net/browse/WS-50), Figma DES-730).
Живе поруч з v1 (`@webitel/ui-chats/ui`) і не залежить від нього.

Вхід — `ChatMessage` з `@webitel/chat-web-sdk` (з таймлайну треду або
`toChatMessage`) і `ThreadModel`, без власного контракту й адаптера. Чому так —
див. [v2: історія приймає `ChatMessage`](../architecture/v2-chat-message.md).
v2 імпортує функції SDK, тож споживачу потрібен `@webitel/chat-web-sdk` `~0.0.25`.

v2 малює лише дві речі: історію повідомлень і поле введення. Верхня панель,
вкладки, Info, Post-processing, права панель і Snooze — відповідальність
застосунку.

## Підключення

1. `setConfig({ i18n })` — той самий виклик, що й для v1; рядки v2
   (`'@webitel/ui-chats'.v2.*`) підмерджуються автоматично.
2. Токени Workspace — обов'язково:

```ts
import '@webitel/styleguide/agent-workspace-app';
```

Без них бульбашки й поле введення не матимуть кольорів і відступів.

## Приклад

```vue
<template>
  <chat-thread
    :thread="thread"
    :messages="snapshot.messages"
    :read-states="snapshot.readStates"
    :self-member-id="selfMemberId"
    :mode="mode"
    :has-more="snapshot.hasOlder"
    @load-more="timeline.loadOlder"
    @send="(body) => timeline.send({ body })"
    @attach="chatSession.sendFiles"
    @seen="() => timeline.markRead()"
  >
    <template #actions="{ insertText, disabled }">
      <!-- швидкі відповіді (WS-53) -->
    </template>
  </chat-thread>
</template>

<script setup lang="ts">
import { ChatThread } from '@webitel/ui-chats/v2';
</script>
```

## `ChatThread`

### Props

| Prop | Тип | За замовчуванням | Примітка |
|---|---|---|---|
| `thread` | `ThreadModel` | — | з нього читаються `members` (і `readStates`, якщо не передано prop `readStates`) |
| `messages` | `readonly ChatMessage[]` | — | від старих до нових; поточна й попередні сесії (`snapshot.messages` таймлайну) |
| `readStates` | `Record<memberId, { readUpToSeq?, deliveredUpToSeq? }>` | з `thread.readStates` | горизонти, як їх веде таймлайн (`snapshot.readStates`); від них залежать галочки |
| `selfMemberId` | `string` | — | id учасника треду, який зараз працює з UI; від нього залежать галочки й сторона повідомлень у внутрішньому чаті |
| `mode` | `'awaiting' \| 'active' \| 'readonly'` | `'active'` | див. «Режими» |
| `hasMore` | `boolean` | `false` | чи є старіша історія |
| `onLoadMore` | `() => Promise<unknown>` | — | біндиться через `@load-more` |
| `onSend` | `(text: string) => Promise<unknown>` | — | біндиться через `@send` |
| `onAttach` | `(files: File[]) => Promise<unknown>` | — | біндиться через `@attach` |
| `actions` | `ChatComposerAction[]` | усі | `'attach' \| 'emoji' \| 'send'` |
| `submitOnEnter` | `boolean` | `true` | як у v1 (мобільні, WTEL-10388) |
| `resolveAvatarUrl` | `(member) => string \| undefined` | — | без нього — ініціали |
| `draft` (v-model) | `string` | внутрішній | для чернеток на рівні застосунку |

### Події

| Подія | Payload | Примітка |
|---|---|---|
| `seen` | `ChatMessage` | найновіше повідомлення, яке оператор побачив унизу історії; може бути ще не відправленим (без `seq`), тож читати краще через `timeline.markRead()` |

### Слоти

| Слот | Props | Примітка |
|---|---|---|
| `actions` | `{ insertText(text), focus(), disabled }` | дії поля введення після attach / emoji |
| `history-end` | — | вміст після найновішого повідомлення, гортається разом з історією (напр. кнопка Snooze); не рахується ні якорем скролу, ні в `seen` |

### Методи (через ref)

| Метод | Примітка |
|---|---|
| `clear()` | очищує чернетку в полі введення, фокус лишається на місці; без поля введення (режим не `active`) нічого не робить. Ctrl+Z тексту не поверне |

`ChatHistory` і `ChatComposer` експортуються окремо — для read-only історії
чи власної оболонки.

## Чому function props, а не events

`@send="…"` у шаблоні біндиться в prop `onSend`, тож компонент може
дочекатися промісу:

- поки проміс у процесі — поле й дії заблоковані, чернетка видима;
- resolve — чернетка очищується, фокус повертається в поле;
- reject — чернетка лишається, помилка летить далі; показує її застосунок.

Так само `@load-more`: спінер угорі горить, поки проміс не завершиться.

## Сторона повідомлення

| Тред | Праворуч | Ліворуч |
|---|---|---|
| з клієнтом | усі, хто говорить від контакт-центру: оператори й боти | клієнт |
| внутрішній (усі учасники — оператори або боти) | лише оператор, що працює з UI (`selfMemberId`) | колега, бот |

Тред без відомих `members` внутрішнім не вважається.

## Режими

| `mode` | Історія | Поле введення |
|---|---|---|
| `active` | повідомлення | є |
| `awaiting` | повідомлення + «Очікування, поки оператор прийме чат…» | немає |
| `readonly` | повідомлення | немає |

Як мапити стан задачі на режим — вирішує застосунок.

## Відомі припущення

| Що | Статус | Де змінювати |
|---|---|---|
| Ключі actor'а в metadata (`new_member_id`, `removed_member_id`) | пише im-thread-service, читає `toMemberChange` у chat-web-sdk | chat-web-sdk (`toMemberChange`); запитання до BE — [WS-218](https://webitel.atlassian.net/browse/WS-218) |
| `system.type` `thread_started` / `thread_accepted` / `thread_closed` | не підтверджено: за [WS-22](https://webitel.atlassian.net/browse/WS-22) бекенд пише лише `member_added`, `member_removed`, `transferred` та кастомні флов-повідомлення (старту й кінця чату немає) | `SYSTEM_NOTICES` у `src/v2/scripts/resolveSystemNotice.ts`; запитання до BE — [WS-218](https://webitel.atlassian.net/browse/WS-218) |
| `contact.type === 'webitel'` = внутрішній користувач | перенесено з v1, не підтверджено | `isContactCentreSide.ts` |
| Переклади es / kz / pl / ro / uz / vi | чернетки | `src/v2/locale/*` |
| Статуси `sending` / `failed` | іконки тимчасові, дизайну ще немає (DES-782) | `message-status.vue` |
| Розміри картинок з історії | `toChatMessage` поки не передає `width` / `height`: бокс квадратний до завантаження | chat-web-sdk (`toChatMessage`) |
