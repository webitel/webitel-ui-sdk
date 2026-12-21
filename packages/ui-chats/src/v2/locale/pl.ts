import type { ChatsV2Locale } from './en';

export default {
	composer: {
		placeholder: 'Napisz wiadomość...',
		attach: 'Załącz pliki',
		emoji: 'Emoji',
		send: 'Wyślij',
	},
	attach: {
		photoVideo: 'Zdjęcie/wideo',
		selected: 'Wybrane pliki ({count})',
		captionPlaceholder: 'Dodaj podpis',
		mediaCaptionPlaceholder: 'Podpis (opcjonalnie)',
	},
	history: {
		today: 'Dzisiaj',
		waitingForOperator: 'Oczekiwanie na przyjęcie przez operatora…',
		deletedMessage: 'Wiadomość usunięta',
		unsupportedMessage: 'Nieobsługiwany typ wiadomości',
		download: 'Pobierz',
		openImage: 'Otwórz obraz',
		edited: 'edytowano',
		failure: {
			file_too_large: 'Plik przekracza limit kanału',
			file_unavailable: 'Plik jest niedostępny',
			unsupported_media: 'Nieobsługiwany format pliku',
			recipient_unavailable: 'Odbiorca jest nieosiągalny',
			channel_unavailable: 'Kanał niedostępny, spróbuj później',
			send_failed: 'Nie wysłano',
		},
		fileSendError: 'Błąd wysyłania pliku',
		fileSendErrorRetry: 'Błąd wysyłania pliku. Spróbuj ponownie',
		filesNotSent: {
			one: '{count} plik nie został wysłany',
			few: '{count} pliki nie zostały wysłane',
			many: '{count} plików nie zostało wysłanych',
			other: '{count} pliku nie wysłano',
		},
		retry: 'Ponów',
	},
	systemNotice: {
		started: 'Czat rozpoczęty: {actor}',
		joined: 'Nowy uczestnik czatu: {actor}',
		accepted: 'Czat przyjęty: {actor}',
		transferred: 'Czat przekazany: {actor}',
		left: 'Uczestnik opuścił czat: {actor}',
		ended: 'Czat zakończony: {actor}',
		unknown: 'Zdarzenie systemowe',
		system: 'system',
	},
} satisfies ChatsV2Locale;
