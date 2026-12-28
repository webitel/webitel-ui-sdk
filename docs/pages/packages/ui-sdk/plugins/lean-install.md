# Lean install (`@webitel/ui-sdk/lean`)

Альтернатива стандартному `app.use(WebitelUi, …)` для бандлів, де важить розмір
(наприклад, веб-віджет на сайті клієнта).

Стандартний плагін ([`src/install.ts`](https://github.com/webitel/webitel-ui-sdk/blob/main/src/install.ts))
реєструє всі компоненти й директиви і тягне за собою шрифти, глобальний CSS,
`vidstack` та всі локалі PrimeVue. Lean-версія лише налаштовує PrimeVue з темою
Webitel і реєструє те, що їй передали, включно з іконками.

## Приклад

```ts
import WebitelUiLean from '@webitel/ui-sdk/lean';
import WtButton from '@webitel/ui-sdk/components/wt-button/wt-button.vue';
import Tooltip from 'primevue/tooltip';
import { en } from 'primelocale/js/en.js';
import close from '@webitel/ui-sdk/icons/sprite/close.svg?raw';

app.use(WebitelUiLean, {
	components: { WtButton },
	directives: { tooltip: Tooltip },
	icons: { close },
	locale: en,
});
```

## Опції

| Опція | Що це |
|---|---|
| `components` | компоненти ui-sdk під глобальними іменами (`WtButton`, …) |
| `primevueComponents` | компоненти PrimeVue під іменами, які використовують шаблони ui-sdk (`PButton`, `PPopover`, …) |
| `directives` | директиви (`tooltip`, …) |
| `icons` | іконки ui-sdk, які рендерить застосунок, під іменами для `wt-icon`: `{ close }`, SVG як текст з `@webitel/ui-sdk/icons/sprite/<name>.svg?raw`. Ключі типізовані `IconName`, тож помилка в назві не пройде typecheck |
| `locale` | вбудовані тексти PrimeVue для однієї мови |
| `eventBus` | те саме, що `eventBus` у стандартному плагіні |

## На що зважати

- **Дочірні компоненти.** Передавати треба лише ті компоненти, які застосунок
  рендерить напряму. Компоненти, що самі імпортують свої дочірні (`wt-button`,
  `wt-badge`), тягнуть їх за собою. Частина старіших компонентів ще рендерить
  дочірні за глобальним іменем, без імпорту — тоді ці дочірні теж треба
  передати, а краще додати їхній імпорт у сам компонент. Якщо щось пропущено,
  Vue в dev-режимі попередить `Failed to resolve component`.
- **Іконки.** Lean-версія не реєструє іконки ui-sdk сама: `wt-icon` знаходить лише
  ті, що передані в `icons`, а замість решти показує їхнє ім'я текстом. Тому в
  бандл потрапляють тільки потрібні SVG.
- **Глобальний CSS** (змінні styleguide, типографіка, Tailwind, шрифти)
  lean-версія не підключає — це робить застосунок.
- **Тема PrimeVue** та сама, що й у стандартному плагіні: обидва беруть її з
  `src/plugins/primevue/primevue.options.ts`.

Чому окрема точка входу і що розглядали замість неї — [ADR 0003](../../../../adr/0003-lean-install-entry.md).
