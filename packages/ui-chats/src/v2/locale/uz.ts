import type { ChatsV2Locale } from './en';

export default {
	composer: {
		placeholder: 'Xabar yozing...',
		attach: 'Fayllarni biriktirish',
		emoji: 'Emoji',
		send: 'Yuborish',
	},
	attach: {
		photoVideo: 'Foto/video',
		selected: 'Tanlangan fayllar ({count})',
		captionPlaceholder: "Izoh qo'shing",
		mediaCaptionPlaceholder: 'Izoh (ixtiyoriy)',
	},
	history: {
		today: 'Bugun',
		waitingForOperator: 'Operator qabul qilishi kutilmoqda…',
		deletedMessage: 'Xabar oʻchirildi',
		unsupportedMessage: 'Qoʻllab-quvvatlanmaydigan xabar turi',
		download: 'Yuklab olish',
		openImage: 'Rasmni ochish',
		edited: 'tahrirlangan',
		failure: {
			file_too_large: 'Fayl kanal chegarasidan oshadi',
			file_unavailable: 'Fayl mavjud emas',
			unsupported_media: 'Fayl formati qoʻllab-quvvatlanmaydi',
			recipient_unavailable: 'Qabul qiluvchi bilan bogʻlanib boʻlmaydi',
			channel_unavailable: 'Kanal mavjud emas, keyinroq urinib koʻring',
			send_failed: 'Yuborilmadi',
		},
		fileSendError: 'Faylni yuborishda xatolik',
		fileSendErrorRetry: 'Faylni yuborishda xatolik. Qayta urinib koʻring',
		filesNotSent: {
			other: '{count} ta fayl yuborilmadi',
		},
		retry: 'Qayta urinish',
	},
	systemNotice: {
		started: 'Chat boshlandi: {actor}',
		joined: 'Chatga yangi ishtirokchi: {actor}',
		accepted: 'Chat qabul qilindi: {actor}',
		transferred: 'Chat oʻtkazildi: {actor}',
		left: 'Ishtirokchi chatdan chiqdi: {actor}',
		ended: 'Chat yakunlandi: {actor}',
		unknown: 'Tizim hodisasi',
		system: 'tizim',
	},
} satisfies ChatsV2Locale;
