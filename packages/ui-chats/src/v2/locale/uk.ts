import type { ChatsV2Locale } from './en';

export default {
	composer: {
		placeholder: 'Напишіть повідомлення...',
		attach: 'Прикріпити файли',
		emoji: 'Емодзі',
		send: 'Надіслати',
	},
	attach: {
		photoVideo: 'Фото/відео',
		selected: 'Вибрані файли ({count})',
		captionPlaceholder: 'Додайте підпис',
		mediaCaptionPlaceholder: 'Підпис (необовʼязково)',
	},
	history: {
		today: 'Сьогодні',
		waitingForOperator: 'Очікування, поки оператор прийме чат…',
		deletedMessage: 'Повідомлення видалено',
		unsupportedMessage: 'Непідтримуваний тип повідомлення',
		download: 'Завантажити',
		openImage: 'Відкрити зображення',
		edited: 'змінено',
		failure: {
			file_too_large: 'Файл перевищує ліміт каналу',
			file_unavailable: 'Файл недоступний',
			unsupported_media: 'Непідтримуваний формат файлу',
			recipient_unavailable: 'Отримувач недоступний',
			channel_unavailable: 'Канал недоступний, спробуйте пізніше',
			send_failed: 'Не надіслано',
		},
		fileSendError: 'Помилка надсилання файлу',
		fileSendErrorRetry: 'Помилка надсилання файлу. Спробуйте ще раз',
		filesNotSent: {
			one: '{count} файл не надіслано',
			few: '{count} файли не надіслано',
			many: '{count} файлів не надіслано',
			other: '{count} файлу не надіслано',
		},
		retry: 'Повторити',
	},
	systemNotice: {
		started: 'Чат розпочато: {actor}',
		joined: 'Новий учасник чату: {actor}',
		accepted: 'Чат прийнято: {actor}',
		transferred: 'Чат переведено: {actor}',
		left: 'Учасник вийшов з чату: {actor}',
		ended: 'Чат завершено: {actor}',
		unknown: 'Системна подія',
		system: 'система',
	},
} satisfies ChatsV2Locale;
