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
		comment: 'Comentariu',
		replace: 'Înlocuiește',
		download: 'Descarcă',
		history: 'Istoric',
		filter: ({ plural }) =>
			plural([
				'Filtru',
				'Filtre',
			]),
		total: 'Total',
		ok: 'Ok',
		object: 'Obiect',
		save: 'Salvează',
		saveAs: 'Salvează ca',
		saved: 'Salvat',
		send: 'Trimite',
		sendMessage: 'Trimite mesaj',
		start: 'Start',
		close: 'Închide',
		add: 'Adaugă',
		cancel: 'Anulează',
		import: 'Import',
		export: 'Export',
		true: 'Adevărat',
		title: 'Titlu',
		position: 'Poziție',
		delete: 'Șterge',
		search: 'Caută',
		open: 'Deschide',
		openInHistory: 'Deschide în Istoric',
		name: 'Nume',
		expand: 'Extinde',
		collapse: 'Restrânge',
		generate: 'Generează',
		from: 'De la',
		to: 'Până la',
		today: 'Astăzi',
		clear: 'Șterge',
		tts: 'Text-to-Speech',
		state: 'Stare',
		status: 'Status',
		refresh: 'Reîmprospătează',
		retry: 'Reîncearcă',
		downloadAll: 'Descarcă tot',
		warning: 'Avertisment',
		doNotSave: 'Nu salva',
		required: 'Obligatoriu',
		copy: 'Copiază',
		new: 'Nou',
		createdAt: 'Creat la',
		createdBy: 'Creat de',
		modifiedAt: 'Modificat la',
		modifiedBy: 'Modificat de',
		general: 'General',
		generalInfo: 'Informații generale',
		all: 'Toate {entity}',
		upload: 'Încarcă',
		edit: 'Editează',
		back: 'Înapoi',
		step: 'Pasul { count }',
		more: 'Mai mult',
		read: 'Citește',
		create: 'Creează',
		update: 'Actualizează',
		draggable: 'Tragabil',
		empty: 'Gol',
		unassigned: 'Neatribuit',
		showUnassigned: 'Arată neatribuite',
		group: 'Grup',
		dateTime: 'Dată și oră',
		updatedBy: (/*{ named }*/) => {
			return 'Editat';
		},
		check: 'Verifică',
	},
	// yak zhe ya zaebalsya povtoriaty odni i ti sami slova!!!!
	vocabulary: {
		apply: 'Aplică',
		language: 'Limbă',
		voice: 'Voce',
		format: 'Format',
		text: 'Text',
		yes: 'Da',
		no: 'Nu',
		description: 'Descriere',
		login: 'Autentificare',
		host: 'Gazdă',
		time: 'Timp',
		channel: 'Canal | Canale',
		file: 'Fișier | Fișiere',
		logout: 'Deconectare',
		priority: 'Prioritate | Priorități',
		color: 'Culoare',
		variables: 'Variabilă | Variabile',
		type: 'Tip',
		tag: 'Etichetă | Etichete',
		output: 'Ieșire | Ieșiri',
		values: 'Valoare | Valori',
		keys: 'Cheie | Chei',
		duration: 'Durată',
		reset: 'Resetează',
		errors: 'Eroare | Erori',
		labels: 'Etichetă | Etichete',
		permissions: 'Permisiune | Permisiuni',
		options: 'Opțiune | Opțiuni',
		emails: 'Email | Email-uri',
		phones: 'Telefon | Telefoane',
		messaging: 'Mesagerie',
		emptyResultSearch: 'Căutarea nu a returnat niciun rezultat',
		contact: 'Contact | Contacte',
		column: 'Coloană | Coloane',
		notification: 'Notificare | Notificări',
		screencast: 'Înregistrare ecran',
		password: 'Parolă',
		number: 'Număr',
		expireAt: 'Expiră la',
		destination: 'Destinație',
		utilizationProgress: 'Progresul utilizării',
		settings: 'Setări',
	},
	// date-related texts
	date: {
		sec: 'Sec',
		timezone: 'Fus orar | Fuse orare',
	},
	// locales, related to user access, permissions, etc.
	access: {
		ObAC: 'Gestionat de operațiuni',
		RbAC: 'Gestionat de înregistrări',
		operations: 'Operațiuni',
		rbacDefault: 'Acces implicit bazat pe înregistrări',
		accessMode: {
			[AccessMode.Forbidden]: 'Interzis',
			[AccessMode.Allow]: 'Permite',
			[AccessMode.Manage]: 'Permite cu delegare',
		},
	},
	// describes Webitel system entities
	objects: {
		team: 'Echipă | Echipe',
		supervisor: 'Supervizor | Supervizori',
		auditor: 'Auditor | Auditori',
		region: 'Regiune | Regiuni',
		communicationType: 'Tip comunicare | Tipuri comunicare',
		interactionType: {
			interactionType: 'Tip de interacțiune',
			[ChannelType.Call]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Call}`),
			[ChannelType.Chat]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Chat}`),
			[ChannelType.Email]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Email}`),
		},
		interactionStatus: {
			interactionStatus: ({ linked }) => linked('reusable.status'),
			[InteractionStatus.NotEvaluated]: 'Neevaluat',
			[InteractionStatus.Pending]: 'În așteptare',
			[InteractionStatus.Skipped]: 'Omis',
			[InteractionStatus.Completed]: 'Evaluat',
		},
		interactionHandledBy: {
			interactionHandledBy: 'Gestionat de',
			[InteractionHandledBy.Agent]: 'Agent',
			[InteractionHandledBy.Bot]: 'Bot',
			[InteractionHandledBy.Ivr]: 'IVR',
		},
		interaction: {
			dueDate: 'Termen',
			ratedAt: 'Data evaluării',
			skippedAt: 'Data omiterii',
			skippedBy: 'Omis de',
			messages: 'Mesaje',
			firstResponse: 'Primul răspuns',
		},
		grantee: 'Beneficiar | Beneficiari',
		grantor: 'Acordant | Acordanți',
		role: 'Rol | Roluri',
		user: 'Utilizator | Utilizatori',
		list: 'Listă | Liste',
		contact: 'Contact | Contacte',
		case: 'Caz | Cazuri',
		calendar: 'Calendar | Calendare',
		direction: 'Direcție',
		gateway: 'Gateway | Gateway-uri',
		hangupCause: 'Cauză închidere',
		hasOption: 'Are opțiune',
		hasRecording: 'Înregistrare',
		amdResult: 'Rezultat AMD',
		ratedBy: 'Evaluat de',
		talkDuration: 'Durată convorbire',
		totalDuration: 'Durată totală',
		transcription: 'Transcriere',
		attachment: 'Atașament | Atașamente',
		owner: 'Proprietar | Proprietari',
		skill: 'Competență | Competențe',
		customization: {
			customization: 'Personalizare | Personalizări',
		},
		customLookup: {
			customLookup: 'Personalizare | Personalizări',
		},
		chatGateway: 'Gateway chat | Gateway-uri chat',
		chat: {
			chat: 'Chat | Chat-uri',
			draftPlaceholder: 'Scrie un mesaj...',
		},
		queue: {
			progressiveCount: 'Număr apeluri progresive',
			queue: 'Coadă | Cozi',
			queueType: 'Tip de coadă | Tipuri de cozi',
			type: {
				[QueueType.INBOUND_QUEUE]: 'Coadă intrare',
				[QueueType.OFFLINE_QUEUE]: 'Coadă offline',
				[QueueType.OUTBOUND_IVR_QUEUE]: 'Coadă IVR ieșire',
				[QueueType.PREDICTIVE_DIALER]: 'Dialer predictiv',
				[QueueType.PROGRESSIVE_DIALER]: 'Dialer progresiv',
				[QueueType.PREVIEW_DIALER]: 'Dialer previzualizare',
				[QueueType.CHAT_INBOUND_QUEUE]: 'Coadă chat',
				[QueueType.INBOUND_JOB_QUEUE]: 'Coadă sarcini intrare',
				[QueueType.OUTBOUND_JOB_QUEUE]: 'Coadă sarcini ieșire',
			},
		},
		agent: {
			agent: 'Agent | Agenți',
			status: {
				[AgentStatus.Online]: 'Online',
				[AgentStatus.Pause]: 'Pauză',
				[AgentStatus.Offline]: 'Offline',
				[snakeToCamel(AgentStatus.BreakOut)]: 'Pauză mare',
			},
		},
		bucket: 'Balon | Baloane',
		joinedAt: 'Alăturat la',
		leavingAt: 'Părăsit la',
		offeringAt: 'Ofertat la',
		startedAt: 'Începe',
		userStatus: {
			userStatus: 'Starea utilizatorului',
			[UserStatus.Active]: 'Activ',
			[UserStatus.Deactivated]: 'Dezactivat',
		},
		triggerJobState: {
			[EngineTriggerJobState.Idle]: 'Inactiv',
			[EngineTriggerJobState.Active]: 'Activ',
			[EngineTriggerJobState.Done]: 'Finalizat',
			[EngineTriggerJobState.Error]: 'Eroare',
		},
		stopCause: {
			stopCause: 'Motiv sfârșit',
			abandoned: 'Abandonat',
			timeout: 'Timp de așteptare',
			cancel: 'Anulat',
			success: 'Succes',
			failed: 'Eșuat',
			missed: 'Pierdut',
			expired: 'Expirat',
			canceledByTimeout: 'Anulat din cauza timpului expirat',
		},
		memberPriority: 'Prioritate',
		attempts: 'Încercări',
		callReportingResult: {
			result: 'Rezultat',
			abandoned: 'Abandonat',
			cancel: 'Anulat',
			success: 'Succes',
			failed: 'Eșuat',
			missed: 'Pierdut',
			timeout: 'Timp de așteptare',
			endless: 'Nelimitat',
			transferred: 'Transferat',
			shutdown: 'Oprire',
		},
		flow: {
			name: 'Schemă flux | Scheme flux',
			type: {
				[EngineRoutingSchemaType.Chat]: 'Chat',
				[EngineRoutingSchemaType.Voice]: 'Voce',
				[EngineRoutingSchemaType.Service]: 'Serviciu',
				[EngineRoutingSchemaType.Processing]: 'Formulare',
				[EngineRoutingSchemaType.Default]: 'Fără tip',
			},
		},
		messengers: {
			[ChatGatewayProvider.TELEGRAM_BOT]: 'Telegram Bot',
			[ChatGatewayProvider.TELEGRAM_APP]: 'Aplicație Telegram',
			[ChatGatewayProvider.MESSENGER]: 'Meta',
			[ChatGatewayProvider.VIBER]: 'Viber',
			[ChatGatewayProvider.WEBCHAT]: 'Web chat',
			[ChatGatewayProvider.INFOBIP]: 'Infobip',
			[ChatGatewayProvider.CUSTOM]: 'Gateway Chat Personalizat',
			[ChatGatewayProvider.PORTAL]: 'Portal',
		},
		quickReplies: {
			quickReplies: 'Răspuns rapid | Răspunsuri rapide',
			quickRepliesEmpty: 'Nu există încă răspunsuri rapide',
		},
		screenRecordings: 'Înregistrarea ecranului | Înregistrări ecran',
		screenshots: 'Captură de ecran | Capturi de ecran',
		agentPdfs: {
			pdfs: 'PDF | PDFs',
			status: {
				[WebitelMediaExporterExportStatus.Pending]: 'În așteptare',
				[WebitelMediaExporterExportStatus.Processing]: 'Procesare',
				[WebitelMediaExporterExportStatus.Done]: 'Gata',
				[WebitelMediaExporterExportStatus.Failed]: 'Eroare',
			},
		},
		importCSV: 'Importă CSV',
		CSV: {
			skipHeaders: 'Omite anteturile',
			charSet: 'Set de caractere',
			separator: 'Separator',
			CSVColumn: 'Coloană CSV',
			fieldName: 'Nume câmp',
			clearMember: 'Șterge membrul',
		},
	},
	channel: {
		state: {
			[ChannelState.Waiting]: 'În așteptare',
			[ChannelState.Distribute]: 'Distribuie',
			[ChannelState.Offering]: 'Se oferă',
			[ChannelState.Answered]: 'Răspuns',
			[ChannelState.Active]: 'Activ',
			[ChannelState.Bridged]: 'Conectat',
			[ChannelState.Hold]: 'În așteptare',
			[ChannelState.Missed]: 'Pierdut',
			[snakeToCamel(ChannelState.WrapTime)]: 'Timp de încheiere',
			[ChannelState.Processing]: 'Se procesează',
			[ChannelState.Transfer]: 'Transfer',
		},
		type: {
			[ChannelType.Call]: 'Apel',
			[ChannelType.Email]: 'Email',
			[ChannelType.Chat]: 'Chat',
			[ChannelType.Job]: 'Sarcină',
			[ChannelType.OutCall]: 'Apel ieșire',
		},
	},
	calls: {
		direction: {
			[CallDirection.Inbound]: 'Intrare',
			[CallDirection.Outbound]: 'Ieșire',
		},
		connectionQuality: {
			high: 'Calitate excelentă a rețelei',
			medium: 'Calitate instabilă a rețelei',
			low: 'Calitate slabă a rețelei',
		},
	},
	cases: {
		status: 'Status',
		source: 'Sursă',
		author: 'Autor',
		reporter: 'Raportor',
		impacted: 'Afectat',
		assignee: 'Responsabil',
		groupPerformers: 'Grup',
		reason: 'Motiv | Motive',
		rating: 'Evaluare',
		service: 'Serviciu | Servicii',
		selectAService: 'Selectează un serviciu',
		appliedSLA: 'SLA aplicat',
		appliedCondition: 'Condiție aplicată',
		reactionTime: 'Timp de reacție',
		resolutionTime: 'Timp de rezolvare',
		actualReactionTime: 'Timp real de reacție',
		actualResolutionTime: 'Timp real de rezolvare',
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
						linked('objects.customization.customization') +
						': ' +
						linked('objects.contact'),
					[CrmSectionsNew.CustomLookups]: ({ linked }) =>
						linked('objects.customization.customization') +
						': ' +
						'Personalizări', // dont use linked: objects.customLookup.customLookup, coz "linked" doesnt support pluralization
				},
			},
		},
		[WtApplication.Agent]: {
			name: 'Spațiu Agent',
		},
		[WtApplication.Audit]: {
			name: 'Audit',
			sections: {
				[AuditorSections.Scorecards]: 'Fișe de evaluare',
				[AuditorSections.Interactions]: 'Interacțiuni',
			},
		},
		[WtApplication.Crm]: {
			name: 'CRM',
			sections: {
				[CrmSections.Contacts]: 'Contacte',
				[CrmSections.Cases]: 'Cazuri',
				[CrmSections.Priorities]: 'Priorități',
				[CrmSections.CloseReasonGroups]: 'Motive închidere',
				[CrmSections.Statuses]: 'Statusuri',
				[CrmSections.Slas]: 'SLA',
				[CrmSections.ServiceCatalogs]: 'Cataloage servicii',
				[CrmSections.Sources]: 'Surse cazuri',
				[CrmSections.ContactGroups]: 'Grupuri contacte',
			},
		},
		[WtApplication.History]: {
			name: 'Istoric apeluri',
		},
		[WtApplication.Analytics]: {
			name: 'Instrument vizualizare date',
		},
		[WtApplication.Supervisor]: {
			name: 'Spațiu Supervizor',
			sections: {
				[SupervisorSections.Queues]: 'Cozi',
				[SupervisorSections.Agents]: 'Agenți',
				[SupervisorSections.ActiveCalls]: 'Apeluri active',
			},
		},
		[WtApplication.Admin]: {
			name: 'Admin',
			sections: {
				[AdminSections.Users]: 'Utilizatori',
				[AdminSections.License]: 'Licențe',
				[AdminSections.Devices]: 'Dispozitive',
				[AdminSections.Flow]: 'Scheme flux',
				[AdminSections.Dialplan]: 'Planuri apelare',
				[AdminSections.Gateways]: 'Gateway-uri',
				[AdminSections.Chatplan]: 'Planuri chat',
				[AdminSections.ChatGateways]: 'Gateway-uri chat',
				[AdminSections.Skills]: 'Abilități agent',
				[AdminSections.Buckets]: 'Bucket-uri',
				[AdminSections.Media]: 'Fișiere media',
				[AdminSections.ShiftTemplates]: 'Șabloane tură',
				[AdminSections.Blacklist]: 'Liste',
				[AdminSections.Calendars]: 'Calendare',
				[AdminSections.Regions]: 'Locații',
				[AdminSections.Communications]: 'Tipuri comunicare',
				[AdminSections.PauseCause]: 'Motive de pauză',
				[AdminSections.Agents]: 'Agenți',
				[AdminSections.Teams]: 'Echipe',
				[AdminSections.Resources]: 'Resurse',
				[AdminSections.ResourceGroups]: 'Grupuri resurse',
				[AdminSections.Queues]: 'Cozi',
				[AdminSections.Storage]: 'Stocare',
				[AdminSections.StoragePolicies]: 'Politici stocare',
				[AdminSections.CognitiveProfiles]: 'Profile cognitive',
				[AdminSections.EmailProfiles]: 'Profile email',
				[AdminSections.SingleSignOn]: 'Autentificare unică',
				[AdminSections.ImportCsv]: 'Import CSV din fișier',
				[AdminSections.Triggers]: 'Declanșatori',
				[AdminSections.Media]: 'Fișiere media',
				[AdminSections.Roles]: 'Roluri',
				[AdminSections.Objects]: 'Obiecte',
				[AdminSections.Changelogs]: 'Jurnal modificări',
				[AdminSections.Configuration]: 'Configurație',
				[AdminSections.GlobalVariables]: 'Variabile globale',
				[AdminSections.QuickReplies]: 'Răspunsuri rapide',
				[AdminSections.ActivityTypes]: 'Tipuri de activitate',
			},
		},
		[WtApplication.Wfm]: {
			name: 'Managementul forței de muncă',
			sections: {
				[WfmSections.Agents]: 'Agenți',
				[WfmSections.Schedules]: 'Programe',
				[WfmSections.ForecastCalculation]: 'Calculul prognozei',
				[WfmSections.ShiftTemplates]: 'Șabloane tură',
				[WfmSections.PauseTemplates]: 'Șabloane pauză',
				[WfmSections.WorkingConditions]: 'Condiții lucru',
			},
		},
		[WtApplication.Meet]: {
			theCameraIsTurnedOff: 'Camera este oprită',
			theCallIsOnHold: 'În așteptare',
		},
	},
	validation: {
		hourRange: 'Orele trebuie să fie între 00 și 23',
		timerangeEndNotEqualStart:
			'Ora de sfârșit nu poate fi egală cu ora de început',
		timerangeStartLessThanEnd:
			'Ora "De la" nu poate fi mai târzie decât "Până la"',
		timerangeNotIntersect:
			'Intervalele de timp din aceeași zi nu se pot suprapune',
		required: 'Câmpul este obligatoriu',
		numeric: 'Trebuie să fie numeric',
		email: 'Trebuie să arate ca un email',
		gatewayHostValidator: 'Trebuie să arate ca un IPv4 sau FQDN',
		sipAccountValidator: 'Trebuie să arate ca un cont SIP',
		ipValidator: 'Trebuie să arate ca un IPv4',
		macValidator: 'Trebuie să arate ca un MAC',
		minValue: ({ named }) => {
			let text = 'Valoarea nu trebuie să fie mai mică decât';
			if (named('min') != null) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxValue: ({ named }) => {
			let text = 'Valoarea nu trebuie să fie mai mare decât';
			if (named('max') != null) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		minLength: ({ named }) => {
			let text = 'Lungimea nu trebuie să fie mai mică de';
			if (named('min')) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxLength: ({ named }) => {
			let text = 'Lungimea nu trebuie să fie mai mare de';
			if (named('max')) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		sameAs: 'Parolă incorectă',
		requiredArrayValue: 'Matricea nu trebuie să fie goală',
		url: 'Trebuie să arate ca un URL',
		websocketValidator: 'Trebuie să arate ca un URL WebSocket',
		isRegExpMatched: 'Parola trebuie să se potrivească cu expresia regulată:',
		regExpValidator: 'Această expresie regulată nu este validă',
		domainValidator: 'Domeniu incorect',
		decimalValidator:
			'Precizia zecimală nu trebuie să fie mai mare de { count } zecimale',
		latinWithNumber:
			'Codul trebuie să conțină doar litere (A-Z, a-z) și cifre (0-9), și trebuie să înceapă cu o literă',
		integer: 'Câmpul trebuie să conțină doar numere întregi',
		nameAlreadyInUse: 'Acest nume este deja folosit',
		phoneNumberSymbolsValidator:
			"Numărul poate conține doar litere (a-z, A-Z), cifre (0-9) și simbolurile: +, -, _, ., !, ~, *, ', (, )",
		sipPasswordSymbolsValidator:
			'Parola nu poate conține simboluri speciale sau spații',
		loginValidator: () => `Introduceți login-ul în formatul nume${'@'}domeniu`,
		metaApiVersion: 'Trebuie să fie în formatul vXX.X (de exemplu, v24.0)',
	},
	webitelUI: {
		debugRecorder: {
			chipTitle:
				'Înregistrarea pentru depanare este activă. Faceți clic pentru opțiuni.',
			title: 'Înregistrare pentru depanare',
			recordingOn: 'Înregistrarea este activă.',
			summary: '{count} evenimente din {since}.',
			download: 'Descarcă arhiva',
			stop: 'Oprește și șterge datele…',
			confirm:
				'Înregistrarea se oprește în toate aplicațiile Webitel și tot ce s-a înregistrat este șters. Această acțiune nu poate fi anulată. Dacă echipa de suport are nevoie de arhivă, descărcați-o mai întâi.',
			confirmDelete: 'Șterge și oprește',
			cancel: 'Anulează',
			preparing: 'Se pregătește arhiva…',
			deleting: 'Se șterge…',
			failed:
				'Nu a reușit. Încercați din nou sau folosiți webitelDebug în consolă.',
			stopped:
				'Înregistrarea pentru depanare a fost oprită, datele înregistrate au fost șterse.',
			signInToDownload:
				'Pentru a descărca arhiva, conectați-vă ca utilizatorul care a făcut înregistrarea.',
			chipTitleArchive:
				'Înregistrarea pentru depanare s-a oprit. Faceți clic pentru a descărca sau șterge arhiva.',
			ended: 'Înregistrarea s-a oprit. Arhiva se păstrează până o ștergeți.',
			deleteData: 'Șterge datele…',
			confirmArchive:
				'Tot ce s-a înregistrat va fi șters. Acțiunea nu poate fi anulată. Descărcați mai întâi arhiva dacă suportul are nevoie de ea.',
			delete: 'Șterge',
			deleted: 'Datele înregistrate au fost șterse.',
		},
		searchBar: {
			placeholder: 'Caută',
			settingsHint: 'Mod căutare',
			variableSearchHint: 'Format interogare: "cheie=valoare"',
		},
		timepicker: {
			day: 'Zi:',
			hour: 'Oră:',
			min: 'Min:',
			sec: 'Sec:',
		},
		datetimepicker: {
			lastHour: 'Ultima oră',
			lastDay: 'Ultima zi',
		},
		pagination: {
			sizeText: 'Rânduri pe pagină:',
			prev: 'Anterior',
			next: 'Următor',
		},
		appNavigator: {
			title: 'Aplicații Webitel',
			admin: 'Admin',
			agent: 'Agent',
			supervisor: 'Supervizor',
			audit: 'Audit',
			history: 'Istoric',
			grafana: 'Grafana',
			crm: 'CRM',
			wfm: 'WFM',
		},
		headerActions: {
			account: 'Cont',
			docs: 'Documentație',
			settings: 'Setări',
			logout: 'Deconectare',
			buildVersion: 'Versiune build',
		},
		tableActions: {
			filterReset: 'Resetează filtrele',
			columnSelect: 'Selectează coloanele',
			refreshTable: 'Reîmprospătează tabelul',
			expandFilters: 'Extinde filtrele',
		},
		tableColumnSelect: {
			title: 'Selectează coloanele vizibile',
		},
		statusSelect: {
			online: 'Online',
			pause: 'Pauză',
			offline: 'Offline',
			breakOut: 'Pauză mare',
		},
		iconAction: {
			hints: {
				[IconAction.DELETE]: ({ linked }) => linked('reusable.delete'),
				[IconAction.EDIT]: ({ linked }) => linked('reusable.edit'),
				[IconAction.ADD]: ({ linked }) => linked('reusable.add'),
				[IconAction.HISTORY]: ({ linked }) => linked('reusable.history'),
				[IconAction.DOWNLOAD]: ({ linked }) => linked('reusable.download'),
				[IconAction.DOWNLOAD_PDF]: 'Descarcă PDF',
				[IconAction.FILTERS]: ({ linked }) => linked('reusable.filter'),
				[IconAction.COLUMNS]: 'Selectează coloanele',
				[IconAction.VARIABLES]: 'Selectează coloanele variabile',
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
					return `${linked('reusable.add')} contacte`;
				},
				[IconAction.CHAT]: ({ linked }) => linked('objects.chat.chat'),
				[IconAction.SORT]: ({ named }) => {
					const order = named('order');
					if (order === SortSymbols.ASC) return 'Sortare crescătoare';
					if (order === SortSymbols.DESC) return 'Sortare descrescătoare';
					return 'Sortare';
				},
				[IconAction.UPLOAD]: ({ linked }) => linked('reusable.upload'),
				[IconAction.LOGOUT]: 'Închide sesiunile',
			},
		},
		errorPages: {
			goBack: 'Înapoi',
			page403: {
				title: 'Acces interzis',
				text: 'Ne pare rău, nu aveți suficiente privilegii pentru a vedea această pagină.',
			},
			page404: {
				title: 'Se pare că v-ați pierdut',
				text: 'Ne pare rău, nu putem găsi pagina dorită.',
			},
		},
		copyAction: {
			copy: 'Copiază',
			copied: 'Copiat în clipboard!',
		},
		password: {
			hashHint:
				'Introduceți valoarea doar dacă doriți să o editați (sau să creați una nouă). Câmpul gol va lăsa valoarea neschimbată',
		},
		auditForm: {
			question: 'Criteriu',
			option: 'Opțiune | Opțiuni',
			score: 'Scor | Scoruri',
			addQuestion: 'Adaugă criteriu',
			addGroup: 'Adaugă grup',
			groupName: 'Numele grupului',
			dropCriteriaHint:
				'Trageți criteriile aici sau faceți clic pe ADAUGĂ CRITERIU.',
			noCriteria: 'Încă nu există criterii',
			answerType: 'Tip răspuns',
			type: {
				options: 'Opțiuni',
				score: 'Scor',
				yes: 'Selectează "Da"',
			},
			criticalViolation: 'Încălcare critică',
			allowNa: {
				label: 'N/A',
				hint: 'Permite marcarea acestui criteriu ca Neaplicabil. Nu va fi luat în calcul nici în scor, nici în punctajul maxim.',
			},
			clearSelection: 'Șterge selecția',
			validations: {
				noNegativeMaxScore: 'Scorul maxim trebuie să fie 0 sau mai mare.',
				noNegativeOptions:
					'Cel puțin o opțiune trebuie să aibă scorul 0 sau mai mare.',
			},
			weight: {
				label: 'Pondere',
				hint: 'Înmulțește scorul în total. Implicit este 1: un scor de 5 contează ca 5. Cu ponderea 2, același scor contează ca 10, iar maximul criteriului se dublează și el.',
			},
			requireComment: {
				label: 'Comentariu obligatoriu',
				scoreLabel: 'Comentariu obligatoriu dacă scorul este ≤',
				criticalViolationHint:
					'Un comentariu este obligatoriu pentru încălcările critice.',
			},
		},
		deleteConfirmationPopup: {
			title: 'Confirmă ștergerea',
			askingAlert:
				'Sigur doriți să ștergeți {subject}? Această acțiune nu poate fi anulată.',
			tableAskingAlert:
				'Sigur doriți să ștergeți {count} înregistrare? | Sigur doriți să ștergeți {count} înregistrări?',
			deleteAll: 'TOATE',
		},
		saveCopy: {
			title: 'Salvează o copie',
			successNotification: 'Copie salvată!',
		},
		dummy: {
			text: 'Nu există încă înregistrări',
		},
		empty: {
			text: {
				empty: 'Nu există încă înregistrări',
				filters:
					'Din păcate, nicio înregistrare nu se potrivește criteriilor dvs.',
			},
		},
		agentStatusSelect: {
			pauseCausePopup: {
				title: 'Selectează un motiv de pauză',
				min: 'Min',
				unlimited: 'Nelimitat',
			},
			statusSelectErrorPopup: {
				title: 'Atenție',
				message:
					'Limita pentru agenții care pot lua pauză a fost depășită. Pauza nu este disponibilă momentan.',
			},
			activityTypePopup: {
				title: 'Selectați tipul de activitate',
				defaultOption: 'Standard Online',
			},
		},
		pdfGeneration: {
			generationStarted: 'Fișierul dvs. PDF este în curs de creare…',
		},
		saveFailedPopup: {
			title: 'Salvarea a eșuat',
			label: 'Ceva nu a mers bine, vă rugăm să încercați din nou',
			exportToJson: 'Exportă în JSON',
		},
		downloadAction: {
			audioRecordings: 'Înregistrări audio',
			videoRecordings: 'Înregistrări video',
			screenRecordings: 'Înregistrări ecran',
			transcriptions: 'Transcrieri',
		},
		filters: {
			datetime: {
				[RelativeDatetimeValue.Today]: 'Astăzi',
				[RelativeDatetimeValue.ThisWeek]: 'Această săptămână',
				[RelativeDatetimeValue.ThisMonth]: 'Această lună',
				[RelativeDatetimeValue.Custom]: 'Interval personalizat',
			},
			andMore: 'și încă {count}',
			addFilter: ({ linked }) => {
				return `${linked('reusable.add')} un ${linked(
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
			action: 'Operațiune',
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
			rated: 'Evaluat',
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
			showEmptyAmdResult: 'Arată goale',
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
			scorecard: 'Fișă de evaluare',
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
				preset: 'Șablon | Șabloane',
				overwritePresetTitle: 'Un șablon cu acest nume există deja.',
				overwritePresetText: 'Doriți să-l înlocuiți?',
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
			selectedItemsLabel: 'elemente selectate',
		},
		callVisualization: {
			hold: 'Așteptare | Așteptări',
			comment: 'Notă | Note',
			noAudio: 'Nu există înregistrare a apelului',
			recordingDeleted: 'Din păcate, înregistrarea apelului a fost ștearsă',
			addNote: 'Adaugă notă',
			noteText: 'Textul notei',
			changeNoteRange: 'Modificarea intervalului notei',
			created: 'Creat',
			edited: 'Editat',
			editSuccessful: 'Editare reușită',
			errorEditing: 'Eroare la editare',
			noTranscript: 'Nu există transcriere pentru acest fișier',
			transcribingInProgress:
				'Transcrierea este în curs. Vă rugăm să reîmprospătați pagina într-un minut.',
		},
		stt: {
			downloadTxt: 'Descarcă TXT',
			transcribe: 'Transcrie',
			transcriptionError: 'A apărut o eroare în timpul transcrierii apelului',
		},
	},
	systemNotifications: {
		download: {
			inProgress:
				'Descărcare în curs. Înregistrări descărcate: {loaded}/{total}.',
			inProgressCount: 'Descărcare în curs. Înregistrări descărcate: {count}',
			success: 'Descărcat cu succes',
			successWithSkipped: 'Descărcare finalizată. Fișiere omise: {count}.',
		},
		import: {
			inProgress: 'Import în curs. Înregistrări importate: {loaded}/{total}.',
			success: 'Importat cu succes',
		},
		success: {
			update: ({ named }) =>
				`${named('entity').toLowerCase()} a fost actualizat`,
			create: ({ named }) => `${named('entity').toLowerCase()} a fost salvat`,
			delete: ({ named }) => `${named('entity').toLowerCase()} a fost șters`,
		},
		warnings: {
			passwordExpirationMessageDays: 'Parola ta va expira în {amount} zile',
			passwordExpirationMessageHours:
				'Parola ta va expira în mai puțin de {amount} ore',
			licenseExpirationSoonMessage:
				'Licența ta {name} va expira în {amount} zile',
			licenseExpirationMessage: 'Licența ta {name} a expirat',
			tokenExpirationSoonMessage:
				'Tokenul “{name}” va expira în {amount} zi | Tokenul “{name}” va expira în {amount} zile',
			tokenExpirationLessThanDayMessage:
				'Tokenul “{name}” va expira în mai puțin de 1 zi',
			tokenExpirationMessage: 'Tokenul “{name}” a expirat',
		},
	},
	errorNotifications: {
		downloadFailed: 'Nu s-au putut încărca datele. Încercați din nou.',
		importFailed: 'Nu s-au putut importa datele. Încercați din nou.',
		websocketDisconnect:
			'Conexiunea WebSocket a fost pierdută. Vă rugăm să reîncărcați pagina.',
		chatHistoryApi: 'A apărut o eroare la încărcarea istoricului chat-ului',
		markChatProcessed: 'Nu s-a putut muta chat-ul în "Închis"',
		chunkLoadError:
			'Pagina nu a putut fi încărcată. Reîncărcați pagina sau încercați mai târziu.',
	},
	connectionQuality: {
		high: 'Calitate excelentă a rețelei.',
		medium: 'Pot exista întârzieri, verificați rețeaua.',
		low: 'Calitatea rețelei este slabă, verificați rețeaua.',
	},
};
