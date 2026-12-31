# ui-chats v2

Історія повідомлень і поле введення активного чату для нового Workspace
([WS-50](https://webitel.atlassian.net/browse/WS-50), Figma DES-730).
Живе поруч з v1 (`@webitel/ui-chats/ui`) і не залежить від нього.

Вхід — `ChatMessage` з `@webitel/chat-web-sdk` (з таймлайну треду або
`toChatMessage`) і `ThreadModel`, без власного контракту й адаптера. Чому так —
див. [ADR 0004](https://github.com/webitel/webitel-ui-sdk/blob/main/docs/adr/0004-ui-chats-v2-renders-chat-web-sdk-models.md).
v2 імпортує функції SDK, тож споживачу потрібен `@webitel/chat-web-sdk` `~0.0.30`.

Історію можна показати з боку контакт-центру (оператор, за замовчуванням) або з
боку клієнта (напр. відвідувач сайту), див. «Точка зору».

v2 малює лише дві речі: історію повідомлень і поле введення. Верхня панель,
вкладки, Info, Post-processing, права панель і Snooze — відповідальність
застосунку.

## Підключення

1. `setConfig({ i18n })` — той самий виклик, що й для v1; рядки v2
   (`'@webitel/ui-chats'.v2.*`) підмерджуються автоматично. Експортується і з
   `@webitel/ui-chats`, і з `@webitel/ui-chats/v2`; застосунку лише з v2 краще
   брати з `/v2`: кореневий вхід тягне стилі v1 (`css/main.css`).
2. Кольори й відступи — CSS-змінні `--wt-ui-chats-*`, див. «CSS-змінні». За
   замовчуванням вони беруть токени Workspace, тож Workspace підключає лише їх:

```ts
import '@webitel/styleguide/agent-workspace-app';
```

Інший застосунок (напр. вебвіджет) задає `--wt-ui-chats-*` сам; без них і без
токенів Workspace бульбашки й поле введення не матимуть кольорів і відступів.

## Приклад

```vue
<template>
  <chat-thread
    :thread="thread"
    :messages="snapshot.messages"
    :read-states="snapshot.readStates"
    :self-member-id="selfMemberId"
    :time-zone="timeZone"
    :mode="mode"
    :has-more="snapshot.hasOlder"
    @load-more="timeline.loadOlder"
    @send="(body) => timeline.send({ body })"
    @retry="({ message }) => timeline.retry(message.id)"
    @attach="({ files, caption }) => chatSession.sendFiles({ files, caption })"
    @seen="() => timeline.markRead()"
  >
    <template #actions="{ insertText, disabled }">
      <!-- швидкі відповіді (WS-53) -->
    </template>
  </chat-thread>
</template>

<script setup lang="ts">
import { getUserTimeZone } from '@webitel/api-services/utils';
import { ChatThread } from '@webitel/ui-chats/v2';

const timeZone = getUserTimeZone();
</script>
```

## `ChatThread`

### Props

| Prop | Тип | За замовчуванням | Примітка |
|---|---|---|---|
| `thread` | `ChatHistoryThread` (`id`, `members`, `readStates` з `ThreadModel`) | — | з нього читаються `members` (і `readStates`, якщо не передано prop `readStates`). `ThreadModel` підходить; `members` можуть бути read-only, як у таймлайні |
| `messages` | `readonly ChatMessage[]` | — | від старих до нових; поточна й попередні сесії (`snapshot.messages` таймлайну) |
| `readStates` | `Record<memberId, { readUpToSeq?, deliveredUpToSeq? }>` | з `thread.readStates` | горизонти, як їх веде таймлайн (`snapshot.readStates`); від них залежать галочки |
| `selfMemberId` | `string` | — | id учасника треду, який зараз працює з UI; від нього залежать галочки й сторона повідомлень |
| `perspective` | `'contact-centre' \| 'client'` | `'contact-centre'` | з чийого боку показана історія, див. «Точка зору» |
| `mode` | `'awaiting' \| 'active' \| 'readonly'` | `'active'` | див. «Режими» |
| `hasMore` | `boolean` | `false` | чи є старіша історія |
| `onLoadMore` | `() => Promise<unknown>` | — | біндиться через `@load-more` |
| `onSend` | `(text: string) => Promise<unknown>` | — | біндиться через `@send` |
| `onAttach` | `({ files, caption }: { files: File[]; caption: string }) => Promise<void>` | — | біндиться через `@attach`; без нього модалка не відкривається. Див. «Вкладення» |
| `onRetry` | `({ message }: { message: ChatMessage }) => Promise<unknown>` | — | біндиться через `@retry`; без нього кнопки Retry немає. Див. «Невідправлене повідомлення» |
| `actions` | `ChatComposerAction[]` | усі | `'attach' \| 'emoji' \| 'send'` |
| `submitOnEnter` | `boolean` | `true` | як у v1 (мобільні, WTEL-10388) |
| `resolveAvatarUrl` | `(member) => string \| undefined` | — | без нього — ініціали |
| `timeZone` | `string` (IANA, напр. `'Europe/Kyiv'`) | часовий пояс браузера | у ньому розділювачі днів і час повідомлень. Workspace передає налаштування користувача: `getUserTimeZone()` з `@webitel/api-services/utils` |
| `draft` (v-model) | `string` | внутрішній | для чернеток на рівні застосунку |

### Події

| Подія | Payload | Примітка |
|---|---|---|
| `seen` | `ChatMessage` | найновіше повідомлення, яке оператор побачив унизу історії; може бути ще не відправленим (без `seq`), тож читати краще через `timeline.markRead()` |

### Слоти

| Слот | Props | Примітка |
|---|---|---|
| `actions` | `{ insertText(text), focus(), clear(), disabled, attaching }` | дії поля введення після attach / emoji. `disabled` — поле заблоковане; `attaching` — `onAttach` у процесі: поле редагується, але те, що відправляє, має зачекати |
| `history-end` | — | вміст після найновішого повідомлення, гортається разом з історією (напр. кнопка Snooze); не рахується ні якорем скролу, ні в `seen` |

### Методи (через ref)

| Метод | Примітка |
|---|---|
| `clear()` | очищує чернетку в полі введення, фокус лишається на місці; без поля введення (режим не `active`) нічого не робить. Ctrl+Z тексту не поверне |
| `focus()` | ставить фокус у поле введення; без поля введення нічого не робить |
| `isFocused()` | чи фокус зараз у полі введення; без поля введення — `false` |

`ChatHistory` і `ChatComposer` експортуються окремо — для read-only історії
чи власної оболонки.

## Чому function props, а не events

`@send="…"` у шаблоні біндиться в prop `onSend`, тож компонент може
дочекатися промісу:

- поки проміс у процесі — поле й дії заблоковані, чернетка видима;
- resolve — чернетка очищується, фокус повертається в поле;
- reject — чернетка лишається, помилка летить далі; показує її застосунок.

`@attach` тримає менше: поле лишається доступним, вимкнена лише скріпка, а
відправка чекає на файли — див. «Вкладення».

Так само `@load-more`: спінер угорі горить, поки проміс не завершиться.
І `@retry`: поки проміс у процесі — Retry вимкнена й крутиться; reject знову її
вмикає, а помилка летить далі.

## Вкладення

US_30.01 (AC_30.01.01–03, 11). Скріпка відкриває меню:

| Пункт | Що вибирає браузер | Модалка «Attach files» |
|---|---|---|
| Photo/video | `accept="image/*,video/*"`, кілька файлів | сітка прев'ю; на відео — тривалість, на кожній плитці — ✕ |
| File | будь-які файли, кілька | список: мініатюра (для зображень) або іконка типу, як у картках історії (`getFileIconName`), назва, «582 Kb • pdf», кошик |

- Скасований вибір (нуль файлів) модалку не відкриває; той самий файл можна
  вибрати двічі поспіль.
- У модалці: «Selected files (N)», підпис (Photo/video — «Caption (optional)»,
  File — «Add a caption»), SEND / CANCEL. Підпис стартує з
  чернетки поля введення. Enter — SEND (з `submitOnEnter: false` — новий
  рядок, як і в полі введення), Shift+Enter — новий рядок, Esc / ✕ /
  CANCEL закривають без відправки, чернетка лишається. Видалення останнього
  файлу закриває модалку.
- Прев'ю — object URL'и, які створює й відкликає сама модалка (на закриття,
  видалення файлу, перемикання чату). Поки прев'ю вантажиться — розмиття й
  спінер. Відео в сітці — нативний `<video>`, не плеєр:
  [ADR 0005](https://github.com/webitel/webitel-ui-sdk/blob/main/docs/adr/0005-ui-chats-attach-previews-use-native-video.md).
- SEND закриває модалку, очищує чернетку й викликає
  `onAttach({ files, caption })`; `caption` — `''`, якщо підпису немає (або
  лише пробіли). Відправляє застосунок, напр.
  `timeline.send({ body: caption || undefined, attachments })`: v2 сам у
  таймлайн не ходить.
- Поки проміс `onAttach` у процесі: поле редагується, скріпка вимкнена, а
  Enter / кнопка відправки ставлять чернетку в чергу, щоб текст не обігнав
  файли: поле блокується, resolve відправляє чернетку. Фокус повертається в
  поле, якщо оператор не перейшов деінде. Reject летить далі, поле
  розблоковується з невідправленою чернеткою, а невдале повідомлення — в
  історії з Retry. Блокування й черга належать полю введення
  свого чату: перемикання чату їх не переносить, розмонтоване поле нічого не
  відправляє.

Поле введення росте до чотирьох рядків, далі — скрол.

## Статуси власних повідомлень

Лише на власних повідомленнях того, хто працює з UI (`selfMemberId`); статус
рахує `getMessageDelivery` з chat-web-sdk (AC_30.08.04, DES-782): з боку
контакт-центру — за правилом `'every-client'` (прочитано, коли прочитали всі
клієнти), з боку клієнта — за `'any-member'` (прочитано, коли прочитав будь-хто
інший: оператор чи бот).

| Статус | Що видно поруч із часом |
|---|---|
| `sending` | годинник |
| `sent` | нічого |
| `delivered` | одна галочка |
| `read` | дві галочки (синім) |
| `failed` | замість часу й галочок — причина й Retry, див. нижче |

## Типи повідомлень

Як бульбашка малює вкладення (US_30.01, AC_30.01.04–07, Figma DES-720). Порядок
у бульбашці: сітка зображень, потім плеєри, потім файли, а текст — під ними.

| Вміст | Вигляд |
|---|---|
| 1 зображення | 256×192 |
| 2 зображення | дві половини 256×96 |
| 3 зображення | ліворуч 170×128, праворуч 85×64 над 85×63 |
| 4+ зображень | як 3, на останній клітинці «+N», N = кількість − 3 |
| GIF (`image/gif`) | клітинка з чипом «GIF» унизу ліворуч |
| відео | `wt-vidstack-player` розміру SM |
| аудіо | `wt-player` |
| файл | іконка 40px за типом, назва, «66 Kb • pdf»; кілька файлів — стовпчиком |

Клітинки — з обрізкою cover, радіус 8, між ними 1px. Клік по клітинці
відкриває спільну галерею історії на цьому зображенні (AC_30.01.07).

**Документ із MIME `image/*` малюється як зображення**: chat-web-sdk (ADR 5)
відправляє кожне зображення як документ. Виняток — HEIC/HEIF (браузер не
намалює) і документ без безпечного URL (`http:`, `https:`, `blob:`): такі
лишаються карткою файлу й не потрапляють у галерею.

Іконки файлів — кольорові `file-<розширення>` з `@webitel/ui-sdk` (Figma
`File icon`, `16340:4103`; `getFileIconName`): `jpeg` / `docx` / `xlsx` / `pptx`
малюються як `jpg` / `doc` / `xls` / `ppt`, розширення без іконки — `file-any`.
Невідправлений файл — `file-blocked`.

### Поки повідомлення відправляється

`message.status === 'sending'` (AC_30.01.05): кожна клітинка зображення
розмита на 20px зі спінером 24px і нічого не відкриває; у картці файлу спінер
замість іконки, без посилання; відео й аудіо — картками файлів, доки їх не
відправлено. Прев'ю бере `blob:` URL, який chat-web-sdk дає вкладенням
повідомлення, що відправляється. У галерею не потрапляє жодне `blob:`
прев'ю — ні поки повідомлення відправляється, ні після успішної відправки,
доки не прийде серверна копія: SDK тоді відкликає ці URL.

### `data-test` для e2e застосунку

`chat-image-grid`, `chat-image-cell`, `chat-image-hidden-count`,
`chat-attachment-sending` (спінер клітинки чи картки), `chat-file-card`.

## Невідправлене повідомлення

Повідомлення оператора зі статусом `failed` (AC_30.02.01–03, DES-720):

- рядок під бульбашкою: ⚠ причина червоним і, якщо можна, «⟳ Retry»;
- зображення (і документи-зображення) — сірі плитки з іконкою замість картинок,
  без галереї, навіть коли повідомлення ще тримає `blob:` URL; HEIC / HEIF —
  картки файлів, як і поки повідомлення відправлялося;
- файли — іконка `file-blocked` і причина замість розміру, без посилання на
  завантаження; для `send_failed` — «Error sending file. Please try again»,
  а без Retry — «Error sending file».

Причина — `message.failure?.code` з chat-web-sdk; невідомий або відсутній код
показується як `send_failed`. Сирий текст каналу (`failure.message`) — лише в
тултипі над причиною.

| `failure.code` | Текст (en) |
|---|---|
| `file_too_large` | File exceeds channel limit |
| `file_unavailable` | File is unavailable |
| `unsupported_media` | Unsupported file format |
| `recipient_unavailable` | Recipient is unreachable |
| `channel_unavailable` | Channel unavailable, try again later |
| `send_failed` | Not sent; з 2+ вкладеннями — «N files not sent» |

Retry видно, лише коли передано `onRetry`, `mode === 'active'` і
`canRetryMessage` з chat-web-sdk каже, що таймлайн може повторити це
повідомлення (інтерактивне, наприклад, не може). v2 тільки
віддає `{ message }` в `onRetry` і нічого не вирішує сам: повторну відправку
робить застосунок (`timeline.retry(message.id)`), а таймлайн замінює невдале
повідомлення новим.

## Сторона повідомлення

| Тред | Праворуч | Ліворуч |
|---|---|---|
| з клієнтом | усі, хто говорить від контакт-центру: оператори й боти | клієнт |
| внутрішній (усі учасники — оператори або боти) | лише оператор, що працює з UI (`selfMemberId`) | колега, бот |

Тред без відомих `members` внутрішнім не вважається.

Так з боку контакт-центру. З боку клієнта (`perspective: 'client'`) праворуч
лише його власні повідомлення, ліворуч — оператори й боти.

## Точка зору

`perspective` каже, на чиєму боці той, хто працює з UI:

| `perspective` | Хто це | Праворуч | Галочки |
|---|---|---|---|
| `'contact-centre'` (за замовчуванням) | оператор (Workspace) | див. «Сторона повідомлення» | `'every-client'` |
| `'client'` | клієнт, напр. відвідувач сайту | лише власні | `'any-member'` |

Правила лишаються в chat-web-sdk; prop лише обирає, які з них застосувати. Чому
так — [ADR 0004, доповнення](https://github.com/webitel/webitel-ui-sdk/blob/main/docs/adr/0004-ui-chats-v2-renders-chat-web-sdk-models.md#addendum-the-clients-perspective).

## CSS-змінні

Компоненти v2 читають лише свої змінні `--wt-ui-chats-*` (плюс змінні ui-sdk і
PrimeVue: `--spacing-*`, `--text-*`, `--p-*` тощо). Значення за замовчуванням —
у `src/v2/css/defaults.css`, який підключає вхід `@webitel/ui-chats/v2`: на
`:root` і `:host` (для shadow root), у найнижчому шарі
`@layer wt-ui-chats-defaults`, тож значення, задане застосунком будь-де, виграє
незалежно від порядку підключення. Кольори названо за **стороною**, а не роллю:
`outgoing` у Workspace — оператор, у віджеті — відвідувач.

| Змінна | Що | За замовчуванням (`--wt-ws-…`) |
|---|---|---|
| `--wt-ui-chats-thread-gap` | між історією й полем введення | `chat-window-sizes-root-gap` |
| `--wt-ui-chats-history-background` | фон історії | `chat-window-colors-root-background` |
| `--wt-ui-chats-history-gap` | між рядками історії; відступ кнопки «вниз» | `chat-window-sizes-root-gap` |
| `--wt-ui-chats-history-padding-x` / `-padding-y` | поля історії | `chat-window-sizes-root-padding-x` / `-y` |
| `--wt-ui-chats-history-padding-right` | правий відступ історії до смуги прокрутки | `--wt-ui-chats-history-padding-x` + `--wt-ui-chats-history-gap` |
| `--wt-ui-chats-scrollbar-size` | ширина смуги прокрутки історії | `--scrollbar-width` (ui-sdk) |
| `--wt-ui-chats-scrollbar-inset-x` / `-inset-y` | відступ смуги від країв жолоба / від верху й низу історії | `0px` / `0px` |
| `--wt-ui-chats-scrollbar-border-radius` | радіус смуги | `--scrollbar-border-radius` (ui-sdk) |
| `--wt-ui-chats-scrollbar-track-color` / `-thumb-color` / `-thumb-hover-color` | доріжка й повзунок | `--scrollbar-bg-color` / `--scrollbar-thumb-color` / `--scrollbar-hover-thumb-color` (ui-sdk) |
| `--wt-ui-chats-message-gap` | між аватаркою й бульбашкою | `chat-window-sizes-message-item-gap` |
| `--wt-ui-chats-message-padding-x` / `-padding-y` | поля рядка повідомлення | `chat-window-sizes-message-item-padding-x` / `-y` |
| `--wt-ui-chats-bubble-gap` | між частинами бульбашки (вкладення, текст, час) | `chat-window-sizes-message-item-chat-message-gap` |
| `--wt-ui-chats-bubble-padding-x` / `-padding-y` | поля бульбашки | `chat-window-sizes-message-item-chat-message-padding-x` / `-y` |
| `--wt-ui-chats-bubble-border-radius` | радіус бульбашки | `chat-window-sizes-message-item-chat-message-border-radius` |
| `--wt-ui-chats-bubble-incoming-background` / `-color` | вхідна бульбашка (ліворуч) | `chat-window-colors-message-item-chat-message-client-background` / `-color` |
| `--wt-ui-chats-bubble-outgoing-background` / `-color` | вихідна бульбашка (праворуч) | `chat-window-colors-message-item-chat-message-agent-background` / `-color` |
| `--wt-ui-chats-bubble-error-color` | причина невідправлення | `chat-window-colors-message-item-chat-message-agent-error-color` |
| `--wt-ui-chats-composer-background` | фон поля введення | `message-composer-colors-root-background` |
| `--wt-ui-chats-composer-border-radius` | радіус поля введення | `message-composer-sizes-root-border-radius` |
| `--wt-ui-chats-composer-gap` | між полем і діями | `message-composer-sizes-root-gap` |
| `--wt-ui-chats-composer-padding-x` / `-padding-y` | поля поля введення | `message-composer-sizes-root-padding-x` / `-y` |
| `--wt-ui-chats-attach-grid-gap` | сітка прев'ю в модалці «Attach files» | `chat-queue-pannel-sizes-control-panel-gap` |
| `--wt-ui-chats-attach-file-info-color` | назва й розмір файлу в модалці | `chat-queue-pannel-colors-last-message-text-client-read-color` |

Смугу прокрутки історії малює `::-webkit-scrollbar` (Chrome, Edge, Safari): відступи — прозора рамка навколо смуги, тож жолоб ширший за намальовану смугу. Firefox такого не вміє: там тонка смуга тих самих кольорів, без відступів.

Компоненти й функції ui-sdk v2 імпортує за шляхом
(`@webitel/ui-sdk/components/wt-icon/wt-icon.vue`, `@webitel/ui-sdk/scripts/prettifyFileSize`),
не з барелів `@webitel/ui-sdk/components` і `@webitel/ui-sdk/scripts`: вони не
тришейкаються й тягнуть усі компоненти ui-sdk, а `scripts` — ще й i18n ui-sdk з
усіма мовами та jssip. Важкі компоненти — галерея, плеєри, emoji, контекстне
меню — вантажаться на вимогу (`src/v2/ui/lazyComponents.ts`). Правило Biome
`noRestrictedImports` не пускає імпорт з цих барелів у `src/v2` (крім тестів).
Це тимчасово: коли барелі ui-sdk стануть тришейкабельними, v2 повернеться до
них.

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
| `contact.type === 'webitel'` = внутрішній користувач | перенесено з v1, не підтверджено | chat-web-sdk (`CONTACT_CENTRE_CONTACT_TYPE`) |
