import {
	AccessMode,
	InteractionHandledBy,
	InteractionStatus,
	UserStatus,
} from '@webitel/api-services/enums';
import { EngineRoutingSchemaType } from '@webitel/api-services/gen/models/engineRoutingSchemaType';
import { EngineTriggerJobState } from '@webitel/api-services/gen/models/engineTriggerJobState';
import { WebitelMediaExporterExportStatus } from '@webitel/api-services/gen/models/webitelMediaExporterExportStatus';
import {
	AgentStatus,
	CallDirection,
	ChannelState,
	ChannelType,
} from 'webitel-sdk';
import {
	AdminSections,
	AuditorSections,
	ChatGatewayProvider,
	CrmSections,
	CrmSections as CrmSectionsNew,
	IconAction,
	QueueType,
	RelativeDatetimeValue,
	SupervisorSections,
	WfmSections,
	WtApplication,
} from '../../enums';
import { snakeToCamel } from '../../scripts/caseConverters';
import { SortSymbols } from '../../scripts/sortQueryAdapters';

export default {
	// describes reusable buttons, actions, default titles, and other ui elements
	reusable: {
		comment: 'Komentarz',
		replace: 'Zamień',
		download: 'Pobierz',
		history: 'Historia',
		filter: ({ plural }) =>
			plural([
				'Filtr',
				'Filtry',
			]),
		total: 'Suma',
		ok: 'Ok',
		object: 'Obiekt',
		save: 'Zapisz',
		saveAs: 'Zapisz jako',
		saved: 'Zapisano',
		send: 'Wyślij',
		sendMessage: 'Хабар жіберу',
		start: 'Start',
		close: 'Zamknij',
		add: 'Dodaj',
		cancel: 'Anuluj',
		import: 'Import',
		export: 'Eksport',
		true: 'Prawda',
		title: 'Tytuł',
		position: 'Pozycja',
		delete: 'Usuń',
		search: 'Szukaj',
		open: 'Otwórz',
		openInHistory: 'Otwórz w historii',
		name: 'Nazwa',
		expand: 'Rozwiń',
		collapse: 'Zwiń',
		generate: 'Generuj',
		from: 'Od',
		to: 'Do',
		today: 'Dzisiaj',
		clear: 'Wyczyść',
		tts: 'Tekst na mowę',
		state: 'Stan',
		status: 'Status',
		refresh: 'Odśwież',
		retry: 'Ponów',
		downloadAll: 'Pobierz wszystko',
		warning: 'Ostrzeżenie',
		doNotSave: 'Nie zapisuj',
		required: 'Wymagane',
		copy: 'Kopiuj',
		new: 'Nowy',
		createdAt: 'Utworzono',
		createdBy: 'Utworzone przez',
		modifiedAt: 'Zmodyfikowano',
		modifiedBy: 'Zmodyfikowane przez',
		general: 'Ogólne',
		generalInfo: 'Informacje ogólne',
		all: 'Wszystkie {entity}',
		upload: 'Wgraj',
		edit: 'Edytuj',
		back: 'Wstecz',
		step: 'Krok { count }',
		more: 'Więcej',
		read: 'Czytaj',
		create: 'Utwórz',
		update: 'Aktualizuj',
		draggable: 'Przeciągalne',
		empty: 'Puste',
		unassigned: 'Nieprzypisane',
		showUnassigned: 'Pokaż nieprzypisane',
		group: 'Grupa',
		dateTime: 'Data i godzina',
		updatedBy: (/*{ named }*/) => {
			return 'Edytowane';
		},
		check: 'Sprawdź',
	},
	// yak zhe ya zaebalsya povtoriaty odni i ti sami slova!!!!
	vocabulary: {
		apply: 'Zastosuj',
		language: 'Język',
		voice: 'Głos',
		format: 'Format',
		text: 'Tekst',
		yes: 'Tak',
		no: 'Nie',
		description: 'Opis',
		login: 'Login',
		host: 'Host',
		time: 'Czas',
		channel: 'Kanał | Kanały',
		file: 'Plik | Akta',
		logout: 'Wyloguj',
		priority: 'Priorytet | Priorytety',
		color: 'Kolor',
		variables: 'Zmienna | Zmienne',
		type: 'Typ',
		tag: 'Tag | Tagi',
		output: 'Wyjście | Wyjścia',
		values: 'Wartość | Wartości',
		keys: 'Klucz | Klucze',
		duration: 'Czas trwania',
		reset: 'Reset',
		errors: 'Błąd | Błędy',
		labels: 'Etykieta | Etykiety',
		permissions: 'Uprawnienie | Uprawnienia',
		options: 'Opcja | Opcje',
		emails: 'Email | Emaile',
		phones: 'Telefon | Telefony',
		messaging: 'Wiadomości',
		emptyResultSearch: 'Twoje wyszukiwanie nie przyniosło rezultatów',
		contact: 'Kontakt | Kontakty',
		column: 'Kolumna | Kolumny',
		notification: 'Powiadomienie | Powiadomienia',
		screencast: 'Nagranie ekranu',
		password: 'Hasło',
		number: 'Numer',
		expireAt: 'Wygasa',
		destination: 'Cel',
		utilizationProgress: 'Postęp wykorzystania',
		settings: 'Ustawienia',
	},
	// date-related texts
	date: {
		sec: 'Sek',
		timezone: 'Strefa czasowa | Strefy czasowe',
	},
	// locales, related to user access, permissions, etc.
	access: {
		ObAC: 'Zarządzane przez operacje',
		RbAC: 'Zarządzane przez rekordy',
		operations: 'Operacje',
		rbacDefault: 'Domyślny dostęp oparty na rekordach',
		accessMode: {
			[AccessMode.Forbidden]: 'Zabronione',
			[AccessMode.Allow]: 'Zezwól',
			[AccessMode.Manage]: 'Zezwól z delegowaniem',
		},
	},
	// describes Webitel system entities
	objects: {
		team: 'Zespół | Zespoły',
		supervisor: 'Supervisor | Supervisorzy',
		auditor: 'Audytor | Audytorzy',
		region: 'Region | Regiony',
		communicationType: 'Typ komunikacji | Typy komunikacji',
		interactionType: {
			interactionType: 'Typ interakcji',
			[ChannelType.Call]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Call}`),
			[ChannelType.Chat]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Chat}`),
			[ChannelType.Email]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Email}`),
		},
		interactionStatus: {
			interactionStatus: ({ linked }) => linked('reusable.status'),
			[InteractionStatus.NotEvaluated]: 'Nieocenione',
			[InteractionStatus.Pending]: 'Oczekuje',
			[InteractionStatus.Skipped]: 'Pominięte',
			[InteractionStatus.Completed]: 'Ocenione',
		},
		interactionHandledBy: {
			interactionHandledBy: 'Obsłużone przez',
			[InteractionHandledBy.Agent]: 'Agent',
			[InteractionHandledBy.Bot]: 'Bot',
			[InteractionHandledBy.Ivr]: 'IVR',
		},
		interaction: {
			dueDate: 'Termin',
			ratedAt: 'Data oceny',
			skippedAt: 'Data pominięcia',
			skippedBy: 'Pominięte przez',
			messages: 'Wiadomości',
			firstResponse: 'Pierwsza odpowiedź',
		},
		grantee: 'Uprawniony | Uprawnieni',
		grantor: 'Udzielający | Udzielający',
		role: 'Rola | Role',
		user: 'Użytkownik | Użytkownicy',
		list: 'Lista | Listy',
		contact: 'Kontakt | Kontakty',
		case: 'Sprawa | Sprawy',
		calendar: 'Kalendarz | Kalendarze',
		direction: 'Kierunek',
		gateway: 'Bramka | Bramki',
		hangupCause: 'Przyczyna rozłączenia',
		hasOption: 'Ma opcję',
		hasRecording: 'Nagrywanie',
		amdResult: 'Wynik AMD',
		ratedBy: 'Ocenione przez',
		talkDuration: 'Czas rozmowy',
		totalDuration: 'Całkowity czas',
		transcription: 'Transkrypcja',
		attachment: 'Załącznik | Załączniki',
		owner: 'Właściciel | Właściciele',
		skill: 'Umiejętność | Umiejętności',
		customization: {
			customization: 'Dostosowanie | Dostosowania',
		},
		customLookup: {
			customLookup: 'Dostosowanie | Dostosowania',
		},
		chatGateway: 'Bramka czatu | Bramki czatu',
		chat: {
			chat: 'Czat | Czaty',
			draftPlaceholder: 'Napisz wiadomość...',
		},
		queue: {
			progressiveCount: 'Liczba rozmów progresywnych',
			queue: 'Kolejka | Kolejki',
			queueType: 'Typ kolejki | Typy kolejek',
			type: {
				[QueueType.INBOUND_QUEUE]: 'Kolejka przychodząca',
				[QueueType.OFFLINE_QUEUE]: 'Kolejka offline',
				[QueueType.OUTBOUND_IVR_QUEUE]: 'Kolejka IVR wychodząca',
				[QueueType.PREDICTIVE_DIALER]: 'Dialer predykcyjny',
				[QueueType.PROGRESSIVE_DIALER]: 'Dialer progresywny',
				[QueueType.PREVIEW_DIALER]: 'Dialer podglądowy',
				[QueueType.CHAT_INBOUND_QUEUE]: 'Kolejka czatu',
				[QueueType.INBOUND_JOB_QUEUE]: 'Kolejka zadań przychodzących',
				[QueueType.OUTBOUND_JOB_QUEUE]: 'Kolejka zadań wychodzących',
			},
		},
		agent: {
			agent: 'Agent | Agenci',
			status: {
				[AgentStatus.Online]: 'Online',
				[AgentStatus.Pause]: 'Pauza',
				[AgentStatus.Offline]: 'Offline',
				[snakeToCamel(AgentStatus.BreakOut)]: 'Przerwa',
			},
		},
		bucket: 'Kubeł | Kubeły',
		joinedAt: 'Dołączono',
		leavingAt: 'Opuszczono',
		offeringAt: 'Zaoferowano',
		startedAt: 'Początek',
		userStatus: {
			userStatus: 'Status użytkownika',
			[UserStatus.Active]: 'Aktywny',
			[UserStatus.Deactivated]: 'Dezaktywowany',
		},
		triggerJobState: {
			[EngineTriggerJobState.Idle]: 'Bezczynny',
			[EngineTriggerJobState.Active]: 'Aktywny',
			[EngineTriggerJobState.Done]: 'Wykonane',
			[EngineTriggerJobState.Error]: 'Błąd',
		},
		stopCause: {
			stopCause: 'Przyczyna zakończenia',
			abandoned: 'Porzucone',
			timeout: 'Przekroczono czas',
			cancel: 'Anulowane',
			success: 'Sukces',
			failed: 'Niepowodzenie',
			missed: 'Przegapione',
			expired: 'Wygasło',
			canceledByTimeout: 'Anulowano z powodu przekroczenia czasu',
		},
		memberPriority: 'Priorytet',
		attempts: 'Próby',
		callReportingResult: {
			result: 'Wynik',
			abandoned: 'Porzucone',
			cancel: 'Anulowane',
			success: 'Sukces',
			failed: 'Niepowodzenie',
			missed: 'Przegapione',
			timeout: 'Przekroczono czas',
			endless: 'Nieskończony',
			transferred: 'Przekazane',
			shutdown: 'Wyłączenie',
		},
		flow: {
			name: 'Schemat przepływu | Schematy przepływu',
			type: {
				[EngineRoutingSchemaType.Chat]: 'Czat',
				[EngineRoutingSchemaType.Voice]: 'Głos',
				[EngineRoutingSchemaType.Service]: 'Usługa',
				[EngineRoutingSchemaType.Processing]: 'Formularze',
				[EngineRoutingSchemaType.Default]: 'Brak typu',
			},
		},
		messengers: {
			[ChatGatewayProvider.TELEGRAM_BOT]: 'Bot Telegram',
			[ChatGatewayProvider.TELEGRAM_APP]: 'Aplikacja Telegram',
			[ChatGatewayProvider.MESSENGER]: 'Meta',
			[ChatGatewayProvider.VIBER]: 'Viber',
			[ChatGatewayProvider.WEBCHAT]: 'Czat webowy',
			[ChatGatewayProvider.INFOBIP]: 'Infobip',
			[ChatGatewayProvider.CUSTOM]: 'Niestandardowa bramka czatu',
			[ChatGatewayProvider.PORTAL]: 'Portal',
		},
		quickReplies: {
			quickReplies: 'Szybka odpowiedź | Szybkie odpowiedzi',
			quickRepliesEmpty: 'Nie ma jeszcze szybkich odpowiedzi',
		},
		screenRecordings: 'Nagranie ekranu | Nagrania ekranu',
		screenshots: 'Zrzut ekranu | Zrzuty ekranu',
		agentPdfs: {
			pdfs: 'PDF | PDFs',
			status: {
				[WebitelMediaExporterExportStatus.Pending]: 'Oczekujące',
				[WebitelMediaExporterExportStatus.Processing]: 'Przetwarzanie',
				[WebitelMediaExporterExportStatus.Done]: 'Gotowe',
				[WebitelMediaExporterExportStatus.Failed]: 'Błąd',
			},
		},
		importCSV: 'Importuj CSV',
		CSV: {
			skipHeaders: 'Pomiń nagłówki',
			charSet: 'Zestaw znaków',
			separator: 'Separator',
			CSVColumn: 'Kolumna CSV',
			fieldName: 'Nazwa pola',
			clearMember: 'Wyczyść członka',
		},
	},
	channel: {
		state: {
			[ChannelState.Waiting]: 'Oczekiwanie',
			[ChannelState.Distribute]: 'Dystrybucja',
			[ChannelState.Offering]: 'Oferowanie',
			[ChannelState.Answered]: 'Odebrane',
			[ChannelState.Active]: 'Aktywne',
			[ChannelState.Bridged]: 'Połączone',
			[ChannelState.Hold]: 'Wstrzymane',
			[ChannelState.Missed]: 'Nieodebrane',
			[snakeToCamel(ChannelState.WrapTime)]: 'Podsumowanie',
			[ChannelState.Processing]: 'Przetwarzanie',
			[ChannelState.Transfer]: 'Transfer',
		},
		type: {
			[ChannelType.Call]: 'Połączenie',
			[ChannelType.Email]: 'Email',
			[ChannelType.Chat]: 'Czat',
			[ChannelType.Job]: 'Zadanie',
			[ChannelType.OutCall]: 'Połączenie wychodzące',
		},
	},
	calls: {
		direction: {
			[CallDirection.Inbound]: 'Przychodzące',
			[CallDirection.Outbound]: 'Wychodzące',
		},
		connectionQuality: {
			high: 'Doskonała jakość sieci',
			medium: 'Niestabilna jakość sieci',
			low: 'Słaba jakość sieci',
		},
	},
	cases: {
		status: 'Status',
		source: 'Źródło',
		author: 'Autor',
		reporter: 'Zgłaszający',
		impacted: 'Dotknięty',
		assignee: 'Przypisany',
		groupPerformers: 'Grupa',
		reason: 'Powód | Powody',
		rating: 'Ocena',
		service: 'Usługa | Usługi',
		selectAService: 'Wybierz usługę',
		appliedSLA: 'Zastosowane SLA',
		appliedCondition: 'Zastosowany warunek',
		reactionTime: 'Czas reakcji',
		resolutionTime: 'Czas rozwiązania',
		actualReactionTime: 'Rzeczywisty czas reakcji',
		actualResolutionTime: 'Rzeczywisty czas rozwiązania',
	},
	// describes Webitel FRONTEND applications + their navs
	WtApplication: {
		overrideApplicationsAccess: {
			[WtApplication.Crm]: {
				sections: {
					[CrmSectionsNew.CasesExtensions]: ({ linked }) =>
						linked('objects.customization.customization') +
						': ' +
						linked('objects.case'),
					[CrmSectionsNew.ContactsExtensions]: ({ linked }) =>
						`${linked('objects.customization.customization')}: ${linked('objects.contact')}`,
					[CrmSectionsNew.CustomLookups]: ({ linked }) =>
						`${linked('objects.customization.customization')}: Dostosowania`, // dont use linked: objects.customLookup.customLookup, coz "linked" doesnt support pluralization
				},
			},
		},
		[WtApplication.Agent]: {
			name: 'Panel Agenta',
		},
		[WtApplication.Audit]: {
			name: 'Audyt',
			sections: {
				[AuditorSections.Scorecards]: 'Arkusze ocen',
				[AuditorSections.Interactions]: 'Interakcje',
			},
		},
		[WtApplication.Crm]: {
			name: 'CRM',
			sections: {
				[CrmSections.Contacts]: 'Kontakty',
				[CrmSections.Cases]: 'Sprawy',
				[CrmSections.Priorities]: 'Priorytety',
				[CrmSections.CloseReasonGroups]: 'Powody zamknięcia',
				[CrmSections.Statuses]: 'Statusy',
				[CrmSections.Slas]: 'SLA',
				[CrmSections.ServiceCatalogs]: 'Katalogi usług',
				[CrmSections.Sources]: 'Źródła spraw',
				[CrmSections.ContactGroups]: 'Grupy kontaktów',
			},
		},
		[WtApplication.History]: {
			name: 'Historia połączeń',
		},
		[WtApplication.Analytics]: {
			name: 'Narzędzie wizualizacji danych',
		},
		[WtApplication.Supervisor]: {
			name: 'Panel Supervisora',
			sections: {
				[SupervisorSections.Queues]: 'Kolejki',
				[SupervisorSections.Agents]: 'Agenci',
				[SupervisorSections.ActiveCalls]: 'Aktywne połączenia',
			},
		},
		[WtApplication.Admin]: {
			name: 'Admin',
			sections: {
				[AdminSections.Users]: 'Użytkownicy',
				[AdminSections.License]: 'Licencje',
				[AdminSections.Devices]: 'Urządzenia',
				[AdminSections.Flow]: 'Schematy przepływu',
				[AdminSections.Dialplan]: 'Plany wybierania',
				[AdminSections.Gateways]: 'Bramki',
				[AdminSections.Chatplan]: 'Plany czatu',
				[AdminSections.ChatGateways]: 'Bramki czatu',
				[AdminSections.Skills]: 'Umiejętności agenta',
				[AdminSections.Buckets]: 'Pojemniki',
				[AdminSections.Media]: 'Pliki mediów',
				[AdminSections.ShiftTemplates]: 'Szablony zmian',
				[AdminSections.Blacklist]: 'Listy',
				[AdminSections.Calendars]: 'Kalendarze',
				[AdminSections.Regions]: 'Lokalizacje',
				[AdminSections.Communications]: 'Typy komunikacji',
				[AdminSections.PauseCause]: 'Powody pauzy',
				[AdminSections.Agents]: 'Agenci',
				[AdminSections.Teams]: 'Zespoły',
				[AdminSections.Resources]: 'Zasoby',
				[AdminSections.ResourceGroups]: 'Grupy zasobów',
				[AdminSections.Queues]: 'Kolejki',
				[AdminSections.Storage]: 'Magazyn',
				[AdminSections.StoragePolicies]: 'Polityki magazynowania',
				[AdminSections.CognitiveProfiles]: 'Profile kognitywne',
				[AdminSections.EmailProfiles]: 'Profile email',
				[AdminSections.SingleSignOn]: 'Pojedyncze logowanie',
				[AdminSections.ImportCsv]: 'Import CSV z pliku',
				[AdminSections.Triggers]: 'Triggery',
				[AdminSections.Media]: 'Pliki mediów',
				[AdminSections.Roles]: 'Role',
				[AdminSections.Objects]: 'Obiekty',
				[AdminSections.Changelogs]: 'Dziennik zmian',
				[AdminSections.Configuration]: 'Konfiguracja',
				[AdminSections.GlobalVariables]: 'Zmienne globalne',
				[AdminSections.QuickReplies]: 'Szybkie odpowiedzi',
				[AdminSections.ActivityTypes]: 'Typy aktywności',
			},
		},
		[WtApplication.Wfm]: {
			name: 'Zarządzanie personelem',
			sections: {
				[WfmSections.Agents]: 'Agenci',
				[WfmSections.Schedules]: 'Harmonogramy',
				[WfmSections.ForecastCalculation]: 'Obliczanie prognozy',
				[WfmSections.ShiftTemplates]: 'Szablony zmian',
				[WfmSections.PauseTemplates]: 'Szablony przerw',
				[WfmSections.WorkingConditions]: 'Warunki pracy',
			},
		},
		[WtApplication.Meet]: {
			theCameraIsTurnedOff: 'Kamera jest wyłączona',
			theCallIsOnHold: 'Na wstrzymaniu',
		},
	},
	validation: {
		hourRange: 'Godziny muszą być od 00 do 23',
		timerangeEndNotEqualStart:
			'Czas zakończenia nie może być równy czasowi rozpoczęcia',
		timerangeStartLessThanEnd: 'Czas "Od" nie może być późniejszy niż "Do"',
		timerangeNotIntersect:
			'Interwały czasowe w tym samym dniu nie mogą się nakładać',
		required: 'Pole jest wymagane',
		numeric: 'Powinno być numeryczne',
		email: 'Powinno wyglądać jak email',
		gatewayHostValidator: 'Powinno wyglądać jak IPv4 lub FQDN',
		sipAccountValidator: 'Powinno wyglądać jak konto SIP',
		ipValidator: 'Powinno wyglądać jak IPv4',
		macValidator: 'Powinno wyglądać jak MAC',
		minValue: ({ named }) => {
			let text = 'Wartość nie powinna być mniejsza niż';
			if (named('min') != null) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxValue: ({ named }) => {
			let text = 'Wartość nie powinna być większa niż';
			if (named('max') != null) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		minLength: ({ named }) => {
			let text = 'Długość nie powinna być mniejsza niż';
			if (named('min')) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxLength: ({ named }) => {
			let text = 'Długość nie powinna być większa niż';
			if (named('max')) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		sameAs: 'Nieprawidłowe hasło',
		requiredArrayValue: 'Tablica nie powinna być pusta',
		url: 'Powinno wyglądać jak URL',
		websocketValidator: 'Powinno wyglądać jak URL WebSocket',
		isRegExpMatched: 'Hasło musi pasować do wyrażenia regularnego:',
		regExpValidator: 'To wyrażenie regularne jest nieprawidłowe',
		domainValidator: 'Nieprawidłowa domena',
		decimalValidator:
			'Precyzja dziesiętna nie powinna być większa niż { count } miejsc',
		latinWithNumber:
			'Kod musi zawierać tylko litery (A-Z, a-z) i cyfry (0-9) oraz musi zaczynać się od litery',
		integer: 'Pole powinno zawierać tylko liczby całkowite',
		nameAlreadyInUse: 'Ta nazwa jest już używana',
		phoneNumberSymbolsValidator:
			"Numer może zawierać wyłącznie litery (a-z, A-Z), cyfry (0-9) oraz symbole: +, -, _, ., !, ~, *, ', (, )",
		sipPasswordSymbolsValidator:
			'Hasło nie może zawierać znaków specjalnych ani spacji',
		loginValidator: () => `Wprowadź login w formacie nazwa${'@'}domena`,
		metaApiVersion: 'Powinno mieć format vXX.X (np. v24.0)',
	},
	webitelUI: {
		debugRecorder: {
			chipTitle:
				'Nagrywanie do debugowania jest włączone. Kliknij, aby zobaczyć opcje.',
			title: 'Nagrywanie do debugowania',
			recordingOn: 'Nagrywanie jest włączone.',
			summary: 'Zdarzenia: {count}, od {since}.',
			download: 'Pobierz archiwum',
			stop: 'Zatrzymaj i usuń dane…',
			confirm:
				'Nagrywanie zostanie zatrzymane we wszystkich aplikacjach Webitel, a wszystkie nagrane dane zostaną usunięte. Tej operacji nie można cofnąć. Jeśli archiwum jest potrzebne pomocy technicznej, najpierw je pobierz.',
			confirmDelete: 'Usuń i zatrzymaj',
			cancel: 'Anuluj',
			preparing: 'Przygotowywanie archiwum…',
			deleting: 'Usuwanie…',
			failed:
				'Nie udało się. Spróbuj ponownie lub użyj webitelDebug w konsoli.',
			stopped: 'Nagrywanie do debugowania zatrzymane, nagrane dane usunięte.',
			signInToDownload:
				'Aby pobrać archiwum, zaloguj się jako użytkownik, który nagrywał.',
			chipTitleArchive:
				'Nagrywanie do debugowania zostało zatrzymane. Kliknij, aby pobrać lub usunąć archiwum.',
			ended:
				'Nagrywanie zostało zatrzymane. Archiwum jest przechowywane, dopóki go nie usuniesz.',
			deleteData: 'Usuń dane…',
			confirmArchive:
				'Wszystko, co nagrano, zostanie usunięte. Tego nie można cofnąć. Najpierw pobierz archiwum, jeśli potrzebuje go pomoc techniczna.',
			delete: 'Usuń',
			deleted: 'Nagrane dane usunięte.',
		},
		searchBar: {
			placeholder: 'Szukaj',
			settingsHint: 'Tryb wyszukiwania',
			variableSearchHint: 'Format zapytania: "klucz=wartość"',
		},
		timepicker: {
			day: 'Dzień:',
			hour: 'Godzina:',
			min: 'Min:',
			sec: 'Sek:',
		},
		datetimepicker: {
			lastHour: 'Ostatnia godzina',
			lastDay: 'Ostatni dzień',
		},
		pagination: {
			sizeText: 'Wierszy na stronę:',
			prev: 'Poprzednia',
			next: 'Następna',
		},
		appNavigator: {
			title: 'Aplikacje Webitel',
			admin: 'Admin',
			agent: 'Agent',
			supervisor: 'Supervisor',
			audit: 'Audyt',
			history: 'Historia',
			grafana: 'Grafana',
			crm: 'CRM',
			wfm: 'WFM',
		},
		headerActions: {
			account: 'Konto',
			docs: 'Dokumentacja',
			settings: 'Ustawienia',
			logout: 'Wyloguj',
			buildVersion: 'Wersja kompilacji',
		},
		tableActions: {
			filterReset: 'Zresetuj filtry',
			columnSelect: 'Wybierz kolumny',
			refreshTable: 'Odśwież tabelę',
			expandFilters: 'Rozwiń filtry',
		},
		tableColumnSelect: {
			title: 'Wybierz widoczne kolumny',
		},
		statusSelect: {
			online: 'Online',
			pause: 'Pauza',
			offline: 'Offline',
			breakOut: 'Przerwa',
		},
		iconAction: {
			hints: {
				[IconAction.DELETE]: ({ linked }) => linked('reusable.delete'),
				[IconAction.EDIT]: ({ linked }) => linked('reusable.edit'),
				[IconAction.ADD]: ({ linked }) => linked('reusable.add'),
				[IconAction.HISTORY]: ({ linked }) => linked('reusable.history'),
				[IconAction.DOWNLOAD]: ({ linked }) => linked('reusable.download'),
				[IconAction.DOWNLOAD_PDF]: 'Pobierz PDF',
				[IconAction.FILTERS]: ({ linked }) => linked('reusable.filter'),
				[IconAction.COLUMNS]: 'Wybierz kolumny',
				[IconAction.VARIABLES]: 'Wybierz kolumny zmiennych',
				[IconAction.REFRESH]: ({ linked }) => linked('reusable.refresh'),
				[IconAction.EXPAND]: ({ linked }) => linked('reusable.expand'),
				[IconAction.COLLAPSE]: ({ linked }) => linked('reusable.collapse'),
				[IconAction.CLOSE]: ({ linked }) => linked('reusable.close'),
				[IconAction.CLEAR]: ({ linked }) =>
					linked('webitelUI.tableActions.filterReset'),
				[IconAction.ADD_FILTER]: ({ linked }) => linked('reusable.add'),
				[IconAction.SAVE]: ({ linked }) => linked('reusable.save'),
				[IconAction.CANCEL]: ({ linked }) => linked('reusable.cancel'),
				[IconAction.SAVE_PRESET]: ({ linked }) => {
					return `${linked('reusable.save')} ${linked(
						'webitelUI.filters.presets.preset',
					).toLowerCase()}`;
				},
				[IconAction.APPLY_PRESET]: ({ linked }) => {
					return `${linked('vocabulary.apply')} ${linked(
						'webitelUI.filters.presets.preset',
					).toLowerCase()}`;
				},
				[IconAction.ADD_CONTACT]: ({ linked }) => {
					return `${linked('reusable.add')} kontakty`;
				},
				[IconAction.CHAT]: ({ linked }) => linked('objects.chat.chat'),
				[IconAction.SORT]: ({ named }) => {
					const order = named('order');
					if (order === SortSymbols.ASC) return 'Sortowanie rosnąco';
					if (order === SortSymbols.DESC) return 'Sortowanie malejąco';
					return 'Sortowanie';
				},
				[IconAction.UPLOAD]: ({ linked }) => linked('reusable.upload'),
				[IconAction.LOGOUT]: 'Zakończ sesje',
			},
		},
		errorPages: {
			goBack: 'Wróć',
			page403: {
				title: 'Brak dostępu',
				text: 'Przepraszamy, nie masz wystarczających uprawnień, aby zobaczyć tę stronę.',
			},
			page404: {
				title: 'Wygląda na to, że się zgubiłeś',
				text: 'Przepraszamy, nie możemy znaleźć strony, której szukasz.',
			},
		},
		copyAction: {
			copy: 'Kopiuj',
			copied: 'Skopiowano do schowka!',
		},
		password: {
			hashHint:
				'Wprowadź wartość tylko wtedy, gdy chcesz ją edytować (lub utworzyć nową). Puste pole pozostawi wartość bez zmian',
		},
		auditForm: {
			question: 'Kryterium',
			option: 'Opcja | Opcje',
			score: 'Wynik | Wyniki',
			addQuestion: 'Dodaj kryterium',
			addGroup: 'Dodaj grupę',
			groupName: 'Nazwa grupy',
			dropCriteriaHint:
				'Przeciągnij kryteria tutaj lub kliknij DODAJ KRYTERIUM.',
			noCriteria: 'Nie ma jeszcze kryteriów',
			answerType: 'Typ odpowiedzi',
			type: {
				options: 'Opcje',
				score: 'Wynik',
				yes: 'Wybierz "Tak"',
			},
			criticalViolation: 'Krytyczne naruszenie',
			allowNa: {
				label: 'N/A',
				hint: 'Pozwala oznaczyć to kryterium jako Nie dotyczy. Nie będzie wliczane do wyniku ani do maksymalnej liczby punktów.',
			},
			clearSelection: 'Wyczyść wybór',
			validations: {
				noNegativeMaxScore: 'Maksymalny wynik musi wynosić 0 lub więcej.',
				noNegativeOptions:
					'Co najmniej jedna opcja musi mieć wynik 0 lub wyższy.',
			},
			weight: {
				label: 'Waga',
				hint: 'Mnoży wynik w sumie. Domyślnie 1: wynik 5 liczy się jako 5. Przy wadze 2 ten sam wynik liczy się jako 10, a maksimum kryterium również się podwaja.',
			},
			requireComment: {
				label: 'Wymagaj komentarza',
				scoreLabel: 'Wymagaj komentarza, jeśli wynik ≤',
				criticalViolationHint:
					'Komentarz jest wymagany przy krytycznych naruszeniach.',
			},
		},
		deleteConfirmationPopup: {
			title: 'Potwierdź usunięcie',
			askingAlert:
				'Czy na pewno chcesz usunąć {subject}? Tej akcji nie można cofnąć.',
			tableAskingAlert:
				'Czy na pewno chcesz\n usunąć {count} rekord? | Czy na pewno chcesz\n usunąć {count} rekordy?',
			deleteAll: 'WSZYSTKO',
		},
		saveCopy: {
			title: 'Zapisz kopię',
			successNotification: 'Kopia zapisana!',
		},
		dummy: {
			text: 'Nie ma jeszcze żadnych rekordów',
		},
		empty: {
			text: {
				empty: 'Nie ma jeszcze żadnych rekordów',
				filters: 'Niestety, żadne rekordy nie pasują do Twoich kryteriów',
			},
		},
		agentStatusSelect: {
			pauseCausePopup: {
				title: 'Wybierz powód pauzy',
				min: 'Min',
				unlimited: 'Bez limitu',
			},
			statusSelectErrorPopup: {
				title: 'Uwaga',
				message:
					'Przekroczono limit agentów mogących wziąć pauzę. Pauza jest w tej chwili niedostępna.',
			},
			activityTypePopup: {
				title: 'Wybierz typ aktywności',
				defaultOption: 'Standardowy online',
			},
		},
		pdfGeneration: {
			generationStarted: 'Twój plik PDF jest tworzony…',
		},
		saveFailedPopup: {
			title: 'Zapisywanie nie powiodło się',
			label: 'Coś poszło nie tak, spróbuj ponownie',
			exportToJson: 'Eksportuj do JSON',
		},
		downloadAction: {
			audioRecordings: 'Nagrania audio',
			videoRecordings: 'Nagrania wideo',
			screenRecordings: 'Nagrania ekranu',
			transcriptions: 'Transkrypcje',
		},
		filters: {
			datetime: {
				[RelativeDatetimeValue.Today]: 'Dzisiaj',
				[RelativeDatetimeValue.ThisWeek]: 'Ten tydzień',
				[RelativeDatetimeValue.ThisMonth]: 'Ten miesiąc',
				[RelativeDatetimeValue.Custom]: 'Niestandardowy zakres dat',
			},
			andMore: 'i jeszcze {count}',
			addFilter: ({ linked }) => {
				return `${linked('reusable.add')} ${linked(
					'reusable.filter',
				).toLowerCase()}`;
			},
			filterName: ({ linked }) => {
				return linked('vocabulary.column');
			},
			filterValue: ({ linked }) => {
				return linked('vocabulary.values');
			},
			filterValueFrom: ({ linked }) => {
				const from = linked('reusable.from').toLowerCase();
				return `${linked('vocabulary.values')} ${from}`;
			},
			filterLabel: ({ linked }) => {
				return linked('vocabulary.labels');
			},
			actualReactionTime: ({ linked }) => {
				return linked('cases.actualReactionTime');
			},
			actualResolutionTime: ({ linked }) => {
				return linked('cases.actualResolutionTime');
			},
			agent: ({ linked }) => {
				return linked('objects.agent.agent');
			},
			amdResult: ({ linked }) => {
				return linked('objects.amdResult');
			},
			assignee: ({ linked }) => {
				return linked('cases.assignee');
			},
			author: ({ linked }) => {
				return linked('cases.author');
			},
			bucket: ({ linked }) => {
				return linked('objects.bucket');
			},
			cause: ({ linked }) => {
				return linked('objects.hangupCause');
			},
			closeReasonGroups: ({ linked }) => {
				return linked('cases.reason');
			},
			contact: ({ linked }) => {
				return linked('vocabulary.contact');
			},
			contactGroup: ({ linked }) => {
				return linked('cases.groupPerformers');
			},
			createdAt: ({ linked }) => {
				return linked('reusable.createdAt');
			},
			createdAtFrom: ({ linked }) => {
				return linked('reusable.from');
			},
			createdAtTo: ({ linked }) => {
				return linked('reusable.to');
			},
			direction: ({ linked }) => {
				return linked('objects.direction');
			},
			gateway: ({ linked }) => {
				return linked('objects.gateway');
			},
			grantee: ({ linked }) => {
				return linked('objects.grantee');
			},
			hasAttachment: ({ linked }) => {
				return linked('objects.attachment');
			},
			hasFile: ({ linked }) => {
				return linked('objects.hasRecording');
			},
			hasTranscription: ({ linked }) => {
				return linked('objects.transcription');
			},
			hasUser: ({ linked }) => {
				return linked('objects.user');
			},
			userStatus: ({ linked }) => {
				return linked('objects.userStatus.userStatus');
			},
			action: 'Operacja',
			object: ({ linked }) => {
				return linked('reusable.object');
			},
			joinedAt: ({ linked }) => {
				return linked('objects.joinedAt');
			},
			leavingAt: ({ linked }) => {
				return linked('objects.leavingAt');
			},
			offeringAt: ({ linked }) => {
				return linked('objects.offeringAt');
			},
			startedAt: ({ linked }) => {
				return linked('objects.startedAt');
			},
			triggerJobState: ({ linked }) => {
				return linked('objects.callReportingResult.result');
			},
			stopCause: ({ linked }) => {
				return linked('objects.stopCause.stopCause');
			},
			memberPriority: ({ linked }) => {
				return linked('objects.memberPriority');
			},
			attempts: ({ linked }) => {
				return linked('objects.attempts');
			},
			name: ({ linked }) => {
				return linked('reusable.name');
			},
			destination: ({ linked }) => {
				return linked('vocabulary.destination');
			},
			duration: ({ linked }) => {
				return linked('vocabulary.duration');
			},
			result: ({ linked }) => {
				return linked('objects.callReportingResult.result');
			},
			tags: ({ linked }) => {
				return linked('vocabulary.tag');
			},
			flowType: ({ linked }) => {
				return linked('vocabulary.type');
			},
			impacted: ({ linked }) => {
				return linked('cases.impacted');
			},
			contactLabel: ({ linked }) => {
				return linked('vocabulary.labels');
			},
			contactOwner: ({ linked }) => {
				return linked('objects.owner');
			},
			priority: ({ linked }) => {
				return linked('vocabulary.priority');
			},
			queue: ({ linked }) => {
				return linked('objects.queue.queue');
			},
			rated: 'Oceniony',
			ratedBy: ({ linked }) => {
				return linked('objects.ratedBy');
			},
			rating: ({ linked }) => {
				return linked('cases.rating');
			},
			reactionTime: ({ linked }) => {
				return linked('cases.reactionTime');
			},
			reporter: ({ linked }) => {
				return linked('cases.reporter');
			},
			resolutionTime: ({ linked }) => {
				return linked('cases.resolutionTime');
			},
			score: ({ linked }) => {
				return linked('webitelUI.auditForm.score');
			},
			service: ({ linked }) => {
				return linked('cases.service');
			},
			showEmptyAmdResult: 'Pokaż puste',
			sla: ({ linked }) => {
				return linked('cases.appliedSLA');
			},
			slaCondition: ({ linked }) => {
				return linked('cases.appliedCondition');
			},
			source: ({ linked }) => {
				return linked('cases.source');
			},
			status: ({ linked }) => {
				return linked('cases.status');
			},
			tag: ({ linked }) => {
				return linked('vocabulary.tag');
			},
			talkDuration: ({ linked }) => {
				return linked('objects.talkDuration');
			},
			team: ({ linked }) => {
				return linked('objects.team');
			},
			totalDuration: ({ linked }) => {
				return linked('objects.totalDuration');
			},
			user: ({ linked }) => {
				return linked('objects.user');
			},
			modifiedBy: ({ linked }) => {
				return linked('reusable.modifiedBy');
			},
			variable: ({ linked }) => {
				return linked('vocabulary.variables');
			},
			queueType: ({ linked }) => {
				return linked('objects.queue.queueType');
			},
			interactionType: ({ linked }) => {
				return linked('objects.interactionType.interactionType');
			},
			interactionStatus: ({ linked }) => {
				return linked('objects.interactionStatus.interactionStatus');
			},
			interactionHandledBy: ({ linked }) => {
				return linked('objects.interactionHandledBy.interactionHandledBy');
			},
			dueDate: ({ linked }) => {
				return linked('objects.interaction.dueDate');
			},
			ratedAt: ({ linked }) => {
				return linked('objects.interaction.ratedAt');
			},
			skippedAt: ({ linked }) => {
				return linked('objects.interaction.skippedAt');
			},
			skippedBy: ({ linked }) => {
				return linked('objects.interaction.skippedBy');
			},
			messages: ({ linked }) => {
				return linked('objects.interaction.messages');
			},
			firstResponse: ({ linked }) => {
				return linked('objects.interaction.firstResponse');
			},
			scorecard: 'Arkusz ocen',
			queuePeriod: ({ linked }) => {
				return linked('vocabulary.time');
			},
			agentStatus: ({ linked }) => {
				return linked('cases.status');
			},
			auditor: ({ linked }) => {
				return linked('objects.auditor');
			},
			skill: ({ linked }) => {
				return linked('objects.skill');
			},
			supervisor: ({ linked }) => {
				return linked('objects.supervisor');
			},
			utilizationProgress: ({ linked }) => {
				return linked('vocabulary.utilizationProgress');
			},
			region: ({ linked }) => {
				return linked('objects.region');
			},
			presets: {
				preset: 'Preset | Presety',
				overwritePresetTitle: 'Preset o tej nazwie już istnieje.',
				overwritePresetText: 'Czy chcesz go zastąpić?',
				notifications: {
					success: {
						update: ({ linked }) => {
							return linked('systemNotifications.success.update', {
								entity: linked('filters.presets.preset'),
							});
						},
						create: ({ linked }) => {
							return linked('systemNotifications.success.create', {
								entity: linked('filters.presets.preset'),
							});
						},
						delete: ({ linked }) => {
							return linked('systemNotifications.success.delete', {
								entity: linked('filters.presets.preset'),
							});
						},
					},
				},
			},
		},
		select: {
			selectedItemsLabel: 'elementów wybranych',
		},
		callVisualization: {
			hold: 'Zawieszenie | Zawieszenie',
			comment: 'Komentarz | Komentarze',
			noAudio: 'Brak nagrania połączenia',
			recordingDeleted: 'Niestety nagranie połączenia zostało usunięte',
			addNote: 'Dodaj notatkę',
			noteText: 'Treść notatki',
			changeNoteRange: 'Zmiana zakresu notatki',
			created: 'Utworzono',
			edited: 'Edytowano',
			editSuccessful: 'Edycja zakończona pomyślnie',
			errorEditing: 'Błąd edycji',
			noTranscript: 'Brak transkrypcji pliku',
			transcribingInProgress:
				'Trwa transkrypcja pliku. Odśwież stronę za minutę.',
		},
		stt: {
			downloadTxt: 'Pobierz TXT',
			transcribe: 'Transkrybuj',
			transcriptionError: 'Wystąpił błąd podczas transkrypcji',
		},
	},
	systemNotifications: {
		download: {
			inProgress: 'Trwa pobieranie. Pobrano rekordów: {loaded}/{total}.',
			inProgressCount: 'Trwa pobieranie. Pobrano rekordów: {count}',
			success: 'Pobrano pomyślnie',
			successWithSkipped: 'Pobieranie zakończone. Pominięte pliki: {count}.',
		},
		import: {
			inProgress:
				'Trwa importowanie. Zaimportowano rekordów: {loaded}/{total}.',
			success: 'Zaimportowano pomyślnie',
		},
		success: {
			update: ({ named }) =>
				`${named('entity').toLowerCase()} został zaktualizowany`,
			create: ({ named }) => `${named('entity').toLowerCase()} został zapisany`,
			delete: ({ named }) => `${named('entity').toLowerCase()} został usunięty`,
		},
		warnings: {
			passwordExpirationMessageDays: 'Twoje hasło wygaśnie za {amount} dni',
			passwordExpirationMessageHours:
				'Twoje hasło wygaśnie za mniej niż {amount} godzin',
			licenseExpirationSoonMessage:
				'Twoja licencja {name} wygaśnie za {amount} dni',
			licenseExpirationMessage: 'Twoja licencja {name} wygasła',
			tokenExpirationSoonMessage:
				'Token “{name}” wygaśnie za {amount} dzień | Token “{name}” wygaśnie za {amount} dni',
			tokenExpirationLessThanDayMessage:
				'Token “{name}” wygaśnie za mniej niż 1 dzień',
			tokenExpirationMessage: 'Token “{name}” wygasł',
		},
	},
	errorNotifications: {
		downloadFailed: 'Nie udało się załadować danych. Spróbuj ponownie.',
		importFailed: 'Nie udało się zaimportować danych. Spróbuj ponownie.',
		websocketDisconnect:
			'Połączenie WebSocket zostało utracone. Proszę przeładować stronę.',
		chatHistoryApi: 'Wystąpił błąd podczas ładowania historii czatu',
		markChatProcessed: 'Nie udało się przenieść czatu do "Zamkniętych"',
		chunkLoadError:
			'Nie udało się załadować strony. Odśwież stronę lub spróbuj ponownie później.',
	},
	connectionQuality: {
		high: 'Doskonała jakość sieci.',
		medium: 'Możliwe opóźnienia, sprawdź sieć.',
		low: 'Słaba jakość sieci, sprawdź sieć.',
	},
};
