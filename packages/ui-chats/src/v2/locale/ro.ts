// DRAFT: needs native-speaker review (WS-50)
import en, { type ChatsV2Locale } from './en';

export default {
	composer: {
		placeholder: 'Scrie un mesaj...',
		attach: 'Atașează fișiere',
		emoji: 'Emoji',
		send: 'Trimite',
	},
	history: {
		today: 'Astăzi',
		waitingForOperator: 'Se așteaptă acceptarea de către operator…',
		deletedMessage: 'Mesaj șters',
		unsupportedMessage: 'Tip de mesaj neacceptat',
		download: 'Descarcă',
		edited: 'editat',
		failure: {
			file_too_large: 'Fișierul depășește limita canalului',
			file_unavailable: 'Fișierul nu este disponibil',
			unsupported_media: 'Format de fișier neacceptat',
			recipient_unavailable: 'Destinatarul nu poate fi contactat',
			channel_unavailable: 'Canal indisponibil, încearcă mai târziu',
			send_failed: 'Netrimis',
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
