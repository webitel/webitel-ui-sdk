import type { ChatsV2Locale } from './en';

export default {
	composer: {
		placeholder: 'Хабарлама жазыңыз...',
		attach: 'Файлдарды тіркеу',
		emoji: 'Эмодзи',
		send: 'Жіберу',
	},
	attach: {
		photoVideo: 'Фото/бейне',
		selected: 'Таңдалған файлдар ({count})',
		captionPlaceholder: 'Қолтаңба қосыңыз',
		mediaCaptionPlaceholder: 'Қолтаңба (міндетті емес)',
	},
	history: {
		today: 'Бүгін',
		yesterday: 'Кеше',
		newMessages: 'Жаңа хабарлар',
		waitingForOperator: 'Оператордың қабылдауы күтілуде…',
		deletedMessage: 'Хабарлама жойылды',
		unsupportedMessage: 'Қолдау көрсетілмейтін хабарлама түрі',
		download: 'Жүктеп алу',
		openImage: 'Суретті ашу',
		edited: 'өзгертілді',
		failure: {
			file_too_large: 'Файл арна шегінен асады',
			file_unavailable: 'Файл қолжетімсіз',
			unsupported_media: 'Файл пішіміне қолдау көрсетілмейді',
			recipient_unavailable: 'Алушы қолжетімсіз',
			channel_unavailable: 'Арна қолжетімсіз, кейінірек қайталап көріңіз',
			send_failed: 'Жіберілмеді | {count} файл жіберілмеді',
		},
		fileSendError: 'Файлды жіберу қатесі',
		fileSendErrorRetry: 'Файлды жіберу қатесі. Қайталап көріңіз',
		retry: 'Қайталау',
	},
	systemNotice: {
		started: 'Чат басталды: {actor}',
		joined: 'Чатқа жаңа қатысушы: {actor}',
		accepted: 'Чат қабылданды: {actor}',
		transferred: 'Чат ауыстырылды: {actor}',
		left: 'Қатысушы чаттан шықты: {actor}',
		ended: 'Чат аяқталды: {actor}',
		unknown: 'Жүйелік оқиға',
		system: 'жүйе',
	},
} satisfies ChatsV2Locale;
