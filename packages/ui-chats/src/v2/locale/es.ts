import type { ChatsV2Locale } from './en';

export default {
	composer: {
		placeholder: 'Escribe un mensaje...',
		attach: 'Adjuntar archivos',
		emoji: 'Emoji',
		send: 'Enviar',
	},
	attach: {
		photoVideo: 'Foto/vídeo',
		selected: 'Archivos seleccionados ({count})',
		captionPlaceholder: 'Añade un pie de foto',
		mediaCaptionPlaceholder: 'Pie de foto (opcional)',
	},
	history: {
		today: 'Hoy',
		waitingForOperator: 'Esperando a que el operador acepte…',
		deletedMessage: 'Mensaje eliminado',
		unsupportedMessage: 'Tipo de mensaje no compatible',
		download: 'Descargar',
		openImage: 'Abrir imagen',
		edited: 'editado',
		failure: {
			file_too_large: 'El archivo supera el límite del canal',
			file_unavailable: 'El archivo no está disponible',
			unsupported_media: 'Formato de archivo no compatible',
			recipient_unavailable: 'El destinatario no está disponible',
			channel_unavailable: 'Canal no disponible, inténtalo más tarde',
			send_failed: 'No enviado',
		},
		fileSendError: 'Error al enviar el archivo',
		fileSendErrorRetry: 'Error al enviar el archivo. Inténtalo de nuevo',
		filesNotSent: {
			one: '{count} archivo no enviado',
			other: '{count} archivos no enviados',
		},
		retry: 'Reintentar',
	},
	systemNotice: {
		started: 'Chat iniciado por {actor}',
		joined: '{actor} se unió al chat',
		accepted: '{actor} aceptó el chat',
		transferred: '{actor} transfirió el chat',
		left: '{actor} salió del chat',
		ended: 'Chat finalizado por {actor}',
		unknown: 'Evento del sistema',
		system: 'el sistema',
	},
} satisfies ChatsV2Locale;
