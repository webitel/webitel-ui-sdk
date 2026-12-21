import type { ChatsV2Locale } from './en';

export default {
	composer: {
		placeholder: 'Напишите сообщение...',
		attach: 'Прикрепить файлы',
		emoji: 'Эмодзи',
		send: 'Отправить',
	},
	attach: {
		photoVideo: 'Фото/видео',
		selected: 'Выбранные файлы ({count})',
		captionPlaceholder: 'Добавьте подпись',
		mediaCaptionPlaceholder: 'Подпись (необязательно)',
	},
	history: {
		today: 'Сегодня',
		waitingForOperator: 'Ожидание, пока оператор примет чат…',
		deletedMessage: 'Сообщение удалено',
		unsupportedMessage: 'Неподдерживаемый тип сообщения',
		download: 'Скачать',
		openImage: 'Открыть изображение',
		edited: 'изменено',
		failure: {
			file_too_large: 'Файл превышает лимит канала',
			file_unavailable: 'Файл недоступен',
			unsupported_media: 'Неподдерживаемый формат файла',
			recipient_unavailable: 'Получатель недоступен',
			channel_unavailable: 'Канал недоступен, попробуйте позже',
			send_failed: 'Не отправлено',
		},
		fileSendError: 'Ошибка отправки файла',
		fileSendErrorRetry: 'Ошибка отправки файла. Попробуйте ещё раз',
		filesNotSent: {
			one: '{count} файл не отправлен',
			few: '{count} файла не отправлены',
			many: '{count} файлов не отправлено',
			other: '{count} файла не отправлено',
		},
		retry: 'Повторить',
	},
	systemNotice: {
		started: 'Чат начат: {actor}',
		joined: 'Новый участник чата: {actor}',
		accepted: 'Чат принят: {actor}',
		transferred: 'Чат переведён: {actor}',
		left: 'Участник вышел из чата: {actor}',
		ended: 'Чат завершён: {actor}',
		unknown: 'Системное событие',
		system: 'система',
	},
} satisfies ChatsV2Locale;
