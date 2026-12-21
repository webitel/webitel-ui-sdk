import type { ChatsV2Locale } from './en';

export default {
	composer: {
		placeholder: 'Scrie un mesaj...',
		attach: 'Atașează fișiere',
		emoji: 'Emoji',
		send: 'Trimite',
	},
	attach: {
		photoVideo: 'Foto/video',
		selected: 'Fișiere selectate ({count})',
		captionPlaceholder: 'Adaugă o descriere',
		mediaCaptionPlaceholder: 'Descriere (opțional)',
	},
	history: {
		today: 'Astăzi',
		waitingForOperator: 'Se așteaptă acceptarea de către operator…',
		deletedMessage: 'Mesaj șters',
		unsupportedMessage: 'Tip de mesaj neacceptat',
		download: 'Descarcă',
		openImage: 'Deschide imaginea',
		edited: 'editat',
		failure: {
			file_too_large: 'Fișierul depășește limita canalului',
			file_unavailable: 'Fișierul nu este disponibil',
			unsupported_media: 'Format de fișier neacceptat',
			recipient_unavailable: 'Destinatarul nu poate fi contactat',
			channel_unavailable: 'Canal indisponibil, încearcă mai târziu',
			send_failed: 'Netrimis',
		},
		fileSendError: 'Eroare la trimiterea fișierului',
		fileSendErrorRetry: 'Eroare la trimiterea fișierului. Încearcă din nou',
		filesNotSent: {
			one: '{count} fișier netrimis',
			few: '{count} fișiere netrimise',
			other: '{count} de fișiere netrimise',
		},
		retry: 'Reîncearcă',
	},
	systemNotice: {
		started: 'Chat început de {actor}',
		joined: '{actor} s-a alăturat chatului',
		accepted: '{actor} a acceptat chatul',
		transferred: '{actor} a transferat chatul',
		left: '{actor} a părăsit chatul',
		ended: 'Chat încheiat de {actor}',
		unknown: 'Eveniment de sistem',
		system: 'sistem',
	},
} satisfies ChatsV2Locale;
