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
		comment: 'Пікір',
		replace: 'Ауыстыру',
		download: 'Жүктеу',
		history: 'Тарих',
		filter: ({ plural }) =>
			plural([
				'Сүзгі',
				'Сүзгілер',
			]),
		total: 'Барлығы',
		ok: 'Жарайды',
		object: 'Объект',
		save: 'Сақтау',
		saveAs: 'Басқаша сақтау',
		saved: 'Сақталды',
		send: 'Жіберу',
		sendMessage: 'Хабар жіберу',
		start: 'Бастау',
		close: 'Жабу',
		add: 'Қосу',
		cancel: 'Бас тарту',
		import: 'Импорт',
		export: 'Экспорт',
		true: 'Иә',
		title: 'Тақырып',
		position: 'Позиция',
		delete: 'Жою',
		search: 'Іздеу',
		open: 'Ашу',
		openInHistory: 'Тарихта ашу',
		name: 'Атау',
		expand: 'Кеңейту',
		collapse: 'Жігу',
		generate: 'Жасау',
		from: 'Бастап',
		to: 'Дейін',
		today: 'Бүгін',
		clear: 'Тазарту',
		tts: 'Мәтін-дауыс',
		state: 'Күй',
		status: 'Күй',
		refresh: 'Жаңарту',
		retry: 'Қайталау',
		downloadAll: 'Барлығын жүктеу',
		warning: 'Ескерту',
		doNotSave: 'Сақтамау',
		required: 'Міндетті',
		copy: 'Көшіру',
		new: 'Жаңа',
		createdAt: 'Құрылған күні',
		createdBy: 'Құрушы',
		modifiedAt: 'Өзгертілген күні',
		modifiedBy: 'Өзгерткен',
		general: 'Жалпы',
		generalInfo: 'Жалпы ақпарат',
		all: 'Барлық {entity}',
		upload: 'Жүктеу',
		edit: 'Өңдеу',
		back: 'Артқа',
		step: 'Қадам { count }',
		more: 'Көбірек',
		read: 'Оқу',
		create: 'Құру',
		update: 'Жаңарту',
		draggable: 'Сүйретілетін',
		empty: 'Бос',
		unassigned: 'Тағайындалмаған',
		showUnassigned: 'Тағайындалмағандарды көрсету',
		group: 'Топ',
		dateTime: 'Күні мен уақыты',
		updatedBy: (/*{ named }*/) => {
			return 'Өңделген';
		},
		check: 'Тексеру',
	},
	// yak zhe ya zaebalsya povtoriaty odni i ti sami slova!!!!
	vocabulary: {
		apply: 'Қолдану',
		language: 'Тіл',
		voice: 'Дауыс',
		format: 'Пішім',
		text: 'Мәтін',
		yes: 'Иә',
		no: 'Жоқ',
		description: 'Сипаттама',
		login: 'Кіру',
		host: 'Хост',
		time: 'Уақыт',
		channel: 'Канал | Каналдар',
		file: 'Файл | файлдар',
		logout: 'Шығу',
		priority: 'Басымдық | Басымдықтар',
		color: 'Түс',
		variables: 'Айнымалы | Айнымалылар',
		type: 'Түр',
		tag: 'Тег | Тегтер',
		output: 'Шығыс | Шығыстар',
		values: 'Мән | Мәндер',
		keys: 'Кілт | Кілттер',
		duration: 'Ұзақтық',
		reset: 'Қалпына келтіру',
		errors: 'Қате | Қателер',
		labels: 'Белгі | Белгілер',
		permissions: 'Рұқсат | Рұқсаттар',
		options: 'Опция | Опциялар',
		emails: 'Email | Email-дер',
		phones: 'Телефон | Телефондар',
		messaging: 'Хабарлама',
		emptyResultSearch: 'Іздеу нәтижесі табылмады',
		contact: 'Байланыс | Байланыстар',
		column: 'Баған | Бағандар',
		notification: 'Хабарландыру | Хабарландырулар',
		screencast: 'Экран жазбасы',
		password: 'Құпия сөз',
		number: 'Нөмір',
		expireAt: 'Мерзімі',
		destination: 'Мақсат',
		utilizationProgress: 'Пайдалану прогресі',
		settings: 'Параметрлер',
	},
	// date-related texts
	date: {
		sec: 'Сек',
		timezone: 'Уақыт белдеуі | Уақыт белдеулері',
	},
	// locales, related to user access, permissions, etc.
	access: {
		ObAC: 'Операциялар арқылы басқарылады',
		RbAC: 'Жазбалар арқылы басқарылады',
		operations: 'Операциялар',
		rbacDefault: 'Жазбаға негізделген рұқсаттың әдепкі баптауы',
		accessMode: {
			[AccessMode.Forbidden]: 'Тыйым салынған',
			[AccessMode.Allow]: 'Рұқсат ету',
			[AccessMode.Manage]: 'Тапсырумен рұқсат ету',
		},
	},
	// describes Webitel system entities
	objects: {
		team: 'Топ | Топтар',
		supervisor: 'Супервайзер | Супервайзерлер',
		auditor: 'Аудитор | Аудиторлар',
		region: 'Аймақ | Аймақтар',
		communicationType: 'Байланыс түрі | Байланыс түрлері',
		interactionType: {
			interactionType: 'Өзара әрекеттесу түрі',
			[ChannelType.Call]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Call}`),
			[ChannelType.Chat]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Chat}`),
			[ChannelType.Email]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Email}`),
		},
		interactionStatus: {
			interactionStatus: ({ linked }) => linked('reusable.status'),
			[InteractionStatus.NotEvaluated]: 'Бағаланбаған',
			[InteractionStatus.Pending]: 'Күтуде',
			[InteractionStatus.Skipped]: 'Өткізілген',
			[InteractionStatus.Completed]: 'Бағаланған',
		},
		interactionHandledBy: {
			interactionHandledBy: 'Қызмет көрсеткен',
			[InteractionHandledBy.Agent]: 'Оператор',
			[InteractionHandledBy.Bot]: 'Бот',
			[InteractionHandledBy.Ivr]: 'IVR',
		},
		interaction: {
			dueDate: 'Мерзім',
			ratedAt: 'Бағалау күні',
			skippedAt: 'Өткізіп жіберу күні',
			skippedBy: 'Кім өткізіп жіберді',
			messages: 'Хабарламалар',
			firstResponse: 'Алғашқы жауап',
		},
		grantee: 'Тапсырылған | Тапсырылғандар',
		grantor: 'Тапсырушы | Тапсырушылар',
		role: 'Рөл | Рөлдер',
		user: 'Пайдаланушы | Пайдаланушылар',
		list: 'Тізім | Тізімдер',
		contact: 'Байланыс | Байланыстар',
		case: 'Іс | Істер',
		calendar: 'Күнтізбе | Күнтізбелер',
		direction: 'Бағыт',
		gateway: 'Шлюз | Шлюздер',
		hangupCause: 'Қоңырауды тоқтату себебі',
		hasOption: 'Опциясы бар',
		hasRecording: 'Жазу',
		amdResult: 'AMD нәтижесі',
		ratedBy: 'Бағалаған',
		talkDuration: 'Сөйлесу уақыты',
		totalDuration: 'Жалпы уақыт',
		transcription: 'Транскрипция',
		attachment: 'Тіркеме | Тіркемелер',
		owner: 'Ие | Иелер',
		skill: 'Дағды | Дағдылар',
		customization: {
			customization: 'Жекелендіру | Жекелендірулер',
		},
		customLookup: {
			customLookup: 'Жекелендіру | Жекелендірулер',
		},
		chatGateway: 'Чат шлюзі | Чат шлюздер',
		chat: {
			chat: 'Чат | Чаттар',
			draftPlaceholder: 'Хабарлама жазыңыз...',
		},
		queue: {
			progressiveCount: 'Прогрессивті қоңырау саны',
			queue: 'Кезек | Кезектер',
			queueType: 'Кезек түрі | Кезек түрлері',
			type: {
				[QueueType.INBOUND_QUEUE]: 'Кіріс кезегі',
				[QueueType.OFFLINE_QUEUE]: 'Офлайн кезегі',
				[QueueType.OUTBOUND_IVR_QUEUE]: 'Шығыс IVR кезегі',
				[QueueType.PREDICTIVE_DIALER]: 'Болжамды дәйек',
				[QueueType.PROGRESSIVE_DIALER]: 'Прогрессивті дәйек',
				[QueueType.PREVIEW_DIALER]: 'Алдын ала қарау дәйегі',
				[QueueType.CHAT_INBOUND_QUEUE]: 'Чат кезегі',
				[QueueType.INBOUND_JOB_QUEUE]: 'Кіріс тапсырма кезегі',
				[QueueType.OUTBOUND_JOB_QUEUE]: 'Шығыс тапсырма кезегі',
			},
		},
		agent: {
			agent: 'Оператор | Операторлар',
			status: {
				[AgentStatus.Online]: 'Онлайн',
				[AgentStatus.Pause]: 'Пауза',
				[AgentStatus.Offline]: 'Офлайн',
				[snakeToCamel(AgentStatus.BreakOut)]: 'Принудительный перерыв',
			},
		},
		bucket: 'Бакет | Бакеттер',
		joinedAt: 'Қосылған күні',
		leavingAt: 'Шыққан күні',
		offeringAt: 'Ұсынылған күні',
		startedAt: 'Бастау',
		userStatus: {
			userStatus: 'Пайдаланушы күйі',
			[UserStatus.Active]: 'Белсенді',
			[UserStatus.Deactivated]: 'Өшірілген',
		},
		triggerJobState: {
			[EngineTriggerJobState.Idle]: 'Қалған',
			[EngineTriggerJobState.Active]: 'Активті',
			[EngineTriggerJobState.Done]: 'Аяқталды',
			[EngineTriggerJobState.Error]: 'Ақау',
		},
		stopCause: {
			stopCause: 'Аяқталу себебі',
			abandoned: 'Абандондалды',
			timeout: 'Таймақ',
			cancel: 'Болдырмау',
			success: 'Сәтті',
			failed: 'Ақау',
			missed: 'Жоқ',
			expired: 'Төмендеді',
			canceledByTimeout: 'Күту уақыты бойынша болдырылмады',
		},
		memberPriority: 'Приоритет',
		attempts: 'Сынамалар',
		callReportingResult: {
			result: 'Нәтиже',
			abandoned: 'Абандондалды',
			cancel: 'Болдырмау',
			success: 'Сәтті',
			failed: 'Ақау',
			missed: 'Жоқ',
			timeout: 'Таймақ',
			endless: 'Аяқсыз',
			transferred: 'Ауыстырылды',
			shutdown: 'Өшіру',
		},
		flow: {
			name: 'Ағын схемасы | Ағын схемалары',
			type: {
				[EngineRoutingSchemaType.Chat]: 'Чат',
				[EngineRoutingSchemaType.Voice]: 'Дауыс',
				[EngineRoutingSchemaType.Service]: 'Қызмет',
				[EngineRoutingSchemaType.Processing]: 'Пішіндер',
				[EngineRoutingSchemaType.Default]: 'Түрі жоқ',
			},
		},
		messengers: {
			[ChatGatewayProvider.TELEGRAM_BOT]: 'Telegram Bot',
			[ChatGatewayProvider.TELEGRAM_APP]: 'Telegram App',
			[ChatGatewayProvider.MESSENGER]: 'Meta',
			[ChatGatewayProvider.VIBER]: 'Viber',
			[ChatGatewayProvider.WEBCHAT]: 'Web chat',
			[ChatGatewayProvider.INFOBIP]: 'Infobip',
			[ChatGatewayProvider.CUSTOM]: 'Custom Chat Gateway',
			[ChatGatewayProvider.PORTAL]: 'Portal',
		},
		quickReplies: {
			quickReplies: 'Жылдам жауап | Жылдам жауаптар',
			quickRepliesEmpty: 'Жылдам жауаптар әлі жоқ',
		},
		screenRecordings: 'Экран жазбасы | Экран жазбалары',
		screenshots: 'Экран суреті | Экран суреттері',
		agentPdfs: {
			pdfs: 'PDF | PDFs',
			status: {
				[WebitelMediaExporterExportStatus.Pending]: 'Күтуде',
				[WebitelMediaExporterExportStatus.Processing]: 'Өңделуде',
				[WebitelMediaExporterExportStatus.Done]: 'Дайын',
				[WebitelMediaExporterExportStatus.Failed]: 'Қате',
			},
		},
		importCSV: 'CSV импорттау',
		CSV: {
			skipHeaders: 'Тақырыптарды өткізіп жіберу',
			charSet: 'Таңбалар жиыны',
			separator: 'Бөлгіш',
			CSVColumn: 'CSV бағаны',
			fieldName: 'Өріс атауы',
			clearMember: 'Мүшені тазалау',
		},
	},
	channel: {
		state: {
			[ChannelState.Waiting]: 'Күту',
			[ChannelState.Distribute]: 'Тарату',
			[ChannelState.Offering]: 'Ұсыну',
			[ChannelState.Answered]: 'Жауап берілді',
			[ChannelState.Active]: 'Белсенді',
			[ChannelState.Bridged]: 'Қосылды',
			[ChannelState.Hold]: 'Ұстап тұру',
			[ChannelState.Missed]: 'Жіберіп алды',
			[snakeToCamel(ChannelState.WrapTime)]: 'Орау уақыты',
			[ChannelState.Processing]: 'Өңдеу',
			[ChannelState.Transfer]: 'Ауыстыру',
		},
		type: {
			[ChannelType.Call]: 'Қоңырау',
			[ChannelType.Email]: 'Email',
			[ChannelType.Chat]: 'Чат',
			[ChannelType.Job]: 'Тапсырма',
			[ChannelType.OutCall]: 'Шығыс қоңырау',
		},
	},
	calls: {
		direction: {
			[CallDirection.Inbound]: 'Кіріс',
			[CallDirection.Outbound]: 'Шығыс',
		},
		connectionQuality: {
			high: 'Желі сапасы өте жақсы',
			medium: 'Желі сапасы тұрақсыз',
			low: 'Желі сапасы нашар',
		},
	},
	cases: {
		status: 'Мәртебе',
		source: 'Көз',
		author: 'Автор',
		reporter: 'Есеп беруші',
		impacted: 'Әсер еткен',
		assignee: 'Тапсырылған',
		groupPerformers: 'Топ',
		reason: 'Себеп | Себептер',
		rating: 'Бағалау',
		service: 'Қызмет | Қызметтер',
		selectAService: 'Қызметті таңдаңыз',
		appliedSLA: 'Қолданылған SLA',
		appliedCondition: 'Қолданылған шарт',
		reactionTime: 'Реакция уақыты',
		resolutionTime: 'Шешу уақыты',
		actualReactionTime: 'Нақты реакция уақыты',
		actualResolutionTime: 'Нақты шешу уақыты',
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
						`${linked('objects.customization.customization')}: Жекелендірулер`, // dont use linked: objects.customLookup.customLookup, coz "linked" doesnt support pluralization
				},
			},
		},
		[WtApplication.Agent]: {
			name: 'Оператор жұмыс орны',
		},
		[WtApplication.Audit]: {
			name: 'Аудит',
			sections: {
				[AuditorSections.Scorecards]: 'Сауалнамалар',
				[AuditorSections.Interactions]: 'Өзара әрекеттер',
			},
		},
		[WtApplication.Crm]: {
			name: 'CRM',
			sections: {
				[CrmSections.Contacts]: 'Байланыстар',
				[CrmSections.Cases]: 'Істер',
				[CrmSections.Priorities]: 'Басымдықтар',
				[CrmSections.CloseReasonGroups]: 'Жабу себептері',
				[CrmSections.Statuses]: 'Мәртебелер',
				[CrmSections.Slas]: 'SLA',
				[CrmSections.ServiceCatalogs]: 'Қызмет каталогтары',
				[CrmSections.Sources]: 'Іс көздері',
				[CrmSections.ContactGroups]: 'Байланыс топтары',
			},
		},
		[WtApplication.History]: {
			name: 'Қоңырау тарихы',
		},
		[WtApplication.Analytics]: {
			name: 'Деректерді көрсету құралы',
		},
		[WtApplication.Supervisor]: {
			name: 'Супервайзер жұмыс орны',
			sections: {
				[SupervisorSections.Queues]: 'Кезектер',
				[SupervisorSections.Agents]: 'Операторлар',
				[SupervisorSections.ActiveCalls]: 'Белсенді қоңыраулар',
			},
		},
		[WtApplication.Admin]: {
			name: 'Әкімші',
			sections: {
				[AdminSections.Users]: 'Пайдаланушылар',
				[AdminSections.License]: 'Лицензиялар',
				[AdminSections.Devices]: 'Құрылғылар',
				[AdminSections.Flow]: 'Ағын схемалары',
				[AdminSections.Dialplan]: 'Диалпландар',
				[AdminSections.Gateways]: 'Шлюздер',
				[AdminSections.Chatplan]: 'Чатпландар',
				[AdminSections.ChatGateways]: 'Чат шлюздері',
				[AdminSections.Skills]: 'Оператор дағдылары',
				[AdminSections.Buckets]: 'Шелектер',
				[AdminSections.Media]: 'Медиа файлдары',
				[AdminSections.ShiftTemplates]: 'Ауысым үлгілері',
				[AdminSections.Blacklist]: 'Тізімдер',
				[AdminSections.Calendars]: 'Күнтізбелер',
				[AdminSections.Regions]: 'Орналасулар',
				[AdminSections.Communications]: 'Байланыс түрлері',
				[AdminSections.PauseCause]: 'Пауза себептері',
				[AdminSections.Agents]: 'Операторлар',
				[AdminSections.Teams]: 'Топтар',
				[AdminSections.Resources]: 'Ресурстар',
				[AdminSections.ResourceGroups]: 'Ресурс топтары',
				[AdminSections.Queues]: 'Кезектер',
				[AdminSections.Storage]: 'Сақтау',
				[AdminSections.StoragePolicies]: 'Сақтау саясаттары',
				[AdminSections.CognitiveProfiles]: 'Когнитивті профильдер',
				[AdminSections.EmailProfiles]: 'Email профильдері',
				[AdminSections.SingleSignOn]: 'Бір рет кіру',
				[AdminSections.ImportCsv]: 'CSV файлдан импорт',
				[AdminSections.Triggers]: 'Триггерлер',
				[AdminSections.Media]: 'Медиа файлдары',
				[AdminSections.Roles]: 'Рөлдер',
				[AdminSections.Objects]: 'Объектілер',
				[AdminSections.Changelogs]: 'Өзгеріс журналы',
				[AdminSections.Configuration]: 'Конфигурация',
				[AdminSections.GlobalVariables]: 'Жалпы айнымалылар',
				[AdminSections.QuickReplies]: 'Жылдам жауаптар',
				[AdminSections.ActivityTypes]: 'Әрекет түрлері',
			},
		},
		[WtApplication.Wfm]: {
			name: 'Жұмыс күшін басқару',
			sections: {
				[WfmSections.Agents]: 'Агенттер',
				[WfmSections.Schedules]: 'Кестелер',
				[WfmSections.ForecastCalculation]: 'Болжамды есептеу',
				[WfmSections.ShiftTemplates]: 'Ауысым үлгілері',
				[WfmSections.PauseTemplates]: 'Пауза үлгілері',
				[WfmSections.WorkingConditions]: 'Жұмыс шарттары',
			},
		},
		[WtApplication.Meet]: {
			theCameraIsTurnedOff: 'Камера өшірілген',
			theCallIsOnHold: 'Күту режимінде',
		},
	},
	validation: {
		hourRange: 'Сағат 00-ден 23-ке дейін болуы керек',
		timerangeEndNotEqualStart:
			'Аяқталу уақыты басталу уақытына тең болмауы керек',
		timerangeStartLessThanEnd:
			'"Бастап" уақыты "Дейін" уақытынан кеш болмауы керек',
		timerangeNotIntersect:
			'Бір күннің уақыт аралықтары бір-бірімен қиыспауы керек',
		required: 'Өріс міндетті',
		numeric: 'Сандық болуы керек',
		email: 'Email сияқты болуы керек',
		gatewayHostValidator: 'IPv4 немесе FQDN сияқты болуы керек',
		sipAccountValidator: 'SIP есеп сияқты болуы керек',
		ipValidator: 'IPv4 сияқты болуы керек',
		macValidator: 'MAC сияқты болуы керек',
		sameAs: 'Қате құпия сөз',
		requiredArrayValue: 'Массив бос болмауы керек',
		minValue: ({ named }) => {
			let text = 'Мәні кем болмауы керек';
			if (named('min') != null) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxValue: ({ named }) => {
			let text = 'Мәні артық болмауы керек';
			if (named('max') != null) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		minLength: ({ named }) => {
			let text = 'Ұзындығы кем болмауы керек';
			if (named('min')) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxLength: ({ named }) => {
			let text = 'Ұзындығы артық болмауы керек';
			if (named('max')) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		url: 'URL сияқты болуы керек',
		websocketValidator: 'WebSocket url сияқты болуы керек',
		isRegExpMatched: 'Құпия сөз тұрақты өрнекке сәйкес болуы керек:',
		regExpValidator: 'Бұл тұрақты өрнек жарамсыз',
		domainValidator: 'Қате домен',
		decimalValidator: 'Ондық дәлдік { count } таңбадан артық болмауы керек',
		latinWithNumber:
			'Код тек әріптерден (A-Z, a-z) және сандардан (0-9) тұруы керек және әріптен басталуы керек',
		integer: 'Өріс тек бүтін сандарды қамтуы керек',
		nameAlreadyInUse: 'Бұл атау қолданыста',
		phoneNumberSymbolsValidator:
			"Нөмірде тек әріптер (a-z, A-Z), сандар (0-9) және мына таңбалар болуы мүмкін: +, -, _, ., !, ~, *, ', (, )",
		sipPasswordSymbolsValidator:
			'Құпия сөзде арнайы таңбалар мен бос орындар болмауы керек',
		loginValidator: () => `Логинді есім${'@'}домен форматында енгізіңіз`,
		metaApiVersion: 'vXX.X форматында болуы керек (мысалы, v24.0)',
	},
	webitelUI: {
		debugRecorder: {
			chipTitle:
				'Ақауларды іздеуге арналған жазба жүріп жатыр. Әрекеттерді көру үшін басыңыз.',
			title: 'Ақауларды іздеуге арналған жазба',
			recordingOn: 'Жазба қосулы.',
			summary: 'Оқиғалар: {count}, {since} бастап.',
			download: 'Мұрағатты жүктеп алу',
			stop: 'Тоқтату және деректерді жою…',
			confirm:
				'Жазба Webitel-дің барлық қолданбаларында тоқтайды, ал барлық жазылған деректер жойылады. Бұл әрекетті болдырмау мүмкін емес. Егер мұрағат қолдау қызметіне қажет болса, алдымен оны жүктеп алыңыз.',
			confirmDelete: 'Жою және тоқтату',
			cancel: 'Болдырмау',
			preparing: 'Мұрағат дайындалуда…',
			deleting: 'Жойылуда…',
			failed:
				'Сәтсіз аяқталды. Қайталап көріңіз немесе консольдегі webitelDebug-ті пайдаланыңыз.',
			stopped:
				'Ақауларды іздеуге арналған жазба тоқтатылды, жазылған деректер жойылды.',
			signInToDownload:
				'Мұрағатты жүктеп алу үшін жазба жүргізілген пайдаланушы ретінде кіріңіз.',
			chipTitleArchive:
				'Ақауларды іздеуге арналған жазба тоқтатылды. Мұрағатты жүктеп алу немесе жою үшін басыңыз.',
			ended: 'Жазба тоқтатылды. Мұрағат сіз оны жойғанша сақталады.',
			deleteData: 'Деректерді жою…',
			confirmArchive:
				'Жазылғанның бәрі жойылады. Мұны болдырмау мүмкін емес. Қолдау қызметіне қажет болса, алдымен мұрағатты жүктеп алыңыз.',
			delete: 'Жою',
			deleted: 'Жазылған деректер жойылды.',
		},
		searchBar: {
			placeholder: 'Іздеу',
			settingsHint: 'Іздеу режимі',
			variableSearchHint: 'Сұрау форматы: "кілт=мән"',
		},
		timepicker: {
			day: 'Күн:',
			hour: 'Сағат:',
			min: 'Мин:',
			sec: 'Сек:',
		},
		datetimepicker: {
			lastHour: 'Соңғы сағат',
			lastDay: 'Соңғы күн',
		},
		pagination: {
			sizeText: 'Бетке жолдар:',
			prev: 'Алдыңғы',
			next: 'Келесі',
		},
		appNavigator: {
			title: 'Webitel қосымшалары',
			admin: 'Әкімші',
			agent: 'Оператор',
			supervisor: 'Супервайзер',
			audit: 'Аудит',
			history: 'Тарих',
			grafana: 'Grafana',
			crm: 'CRM',
			wfm: 'WFM',
		},
		headerActions: {
			account: 'Есеп',
			docs: 'Құжаттар',
			settings: 'Баптаулар',
			logout: 'Шығу',
			buildVersion: 'Жоба нұсқасы',
		},
		tableActions: {
			filterReset: 'Сүзгілерді қалпына келтіру',
			columnSelect: 'Бағандарды таңдау',
			refreshTable: 'Кестені жаңарту',
			expandFilters: 'Сүзгілерді кеңейту',
		},
		tableColumnSelect: {
			title: 'Көрінетін бағандарды таңдау',
		},
		statusSelect: {
			online: 'Онлайн',
			pause: 'Пауза',
			offline: 'Офлайн',
			breakOut: 'Принудительный перерыв',
		},
		iconAction: {
			hints: {
				[IconAction.DELETE]: ({ linked }) => linked('reusable.delete'),
				[IconAction.EDIT]: ({ linked }) => linked('reusable.edit'),
				[IconAction.ADD]: ({ linked }) => linked('reusable.add'),
				[IconAction.HISTORY]: ({ linked }) => linked('reusable.history'),
				[IconAction.DOWNLOAD]: ({ linked }) => linked('reusable.download'),
				[IconAction.DOWNLOAD_PDF]: 'PDF жүктеу',
				[IconAction.FILTERS]: ({ linked }) => linked('reusable.filter'),
				[IconAction.COLUMNS]: 'Бағандарды таңдау',
				[IconAction.VARIABLES]: 'Айнымалы бағандарды таңдау',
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
					return `${linked('reusable.add')} contacts`;
				},
				[IconAction.CHAT]: ({ linked }) => linked('objects.chat.chat'),
				[IconAction.SORT]: ({ named }) => {
					const order = named('order');
					if (order === SortSymbols.ASC) return 'Өсу бойынша сұрыптау';
					if (order === SortSymbols.DESC) return 'Кему бойынша сұрыптау';
					return 'Сұрыптау';
				},
				[IconAction.UPLOAD]: ({ linked }) => linked('reusable.upload'),
				[IconAction.LOGOUT]: 'Сеанстарды аяқтау',
			},
		},
		errorPages: {
			goBack: 'Артқа қайту',
			page403: {
				title: 'Рұқсат жоқ',
				text: 'Кешіріңіз, бұл бетті көруге жеткілікті құқықтарыңыз жоқ.',
			},
			page404: {
				title: 'Сіз адасып кеткен сияқтысыз',
				text: 'Кешіріңіз, сіз іздеген бетті таба алмаймыз.',
			},
		},
		copyAction: {
			copy: 'Көшіру',
			copied: 'Буферге көшірілді!',
		},
		password: {
			hashHint:
				'Мәніңізді өзгерту үшін (немесе жаңа құру үшін) бос өрісті қалпына келтіру үшін, бос өрісті қалпына келтіру керек',
		},
		auditForm: {
			question: 'Критерий',
			option: 'Опция | Опциялар',
			score: 'Баға | Бағалар',
			addQuestion: 'Критерий қосу',
			addGroup: 'Топ қосу',
			groupName: 'Топ атауы',
			dropCriteriaHint:
				'Критерийлерді осында сүйреңіз немесе КРИТЕРИЙ ҚОСУ түймесін басыңыз.',
			noCriteria: 'Әзірге критерийлер жоқ',
			answerType: 'Жауап түрі',
			type: {
				options: 'Опциялар',
				score: 'Баға',
				yes: '"Иә" таңдау',
			},
			criticalViolation: 'Критикалық бұзу',
			allowNa: {
				label: 'N/A',
				hint: 'Критерийді қолданылмайтын деп белгілеуге мүмкіндік береді. Ол балға да, анкетаның максимумына да есептелмейді.',
			},
			clearSelection: 'Таңдауды тазалау',
			validations: {
				noNegativeMaxScore: 'Ең жоғары баға 0-ден кем болмауы керек.',
				noNegativeOptions:
					'Кемінде бір опцияның бағасы 0-ден кем болмауы керек.',
			},
			weight: {
				label: 'Салмақ',
				hint: 'Қорытындыдағы бағаны көбейтеді. Әдепкі мәні 1: 5 баға 5 ретінде есептеледі. Салмағы 2 болса, сол баға 10 ретінде есептеледі және критерийдің максимумы да екі есе артады.',
			},
			requireComment: {
				label: 'Міндетті пікір',
				scoreLabel: 'Баға ≤ болса, міндетті пікір',
				criticalViolationHint: 'Елеулі бұзушылықтар үшін пікір міндетті.',
			},
		},
		deleteConfirmationPopup: {
			title: 'Жоюды растау',
			askingAlert:
				'Сіз шынымен {subject} жойғыңыз келетініне сенімдісіз бе? Бұл әрекетті қайтару мүмкін емес.',
			tableAskingAlert:
				'Сіз шынымен {count} жазбаны жойғыңыз келетініне сенімдісіз бе? | Сіз шынымен {count} жазбаны жойғыңыз келетініне сенімдісіз бе?',
			deleteAll: 'БАРЛЫҒЫ',
		},
		saveCopy: {
			title: 'Көшірмені сақтау',
			successNotification: 'Көшірме сақталды!',
		},
		dummy: {
			text: 'Әзірге жазбалар жоқ',
		},
		empty: {
			text: {
				empty: 'Әзірге жазбалар жоқ',
				filters:
					'Өкінішке орай, сіздің критерийлеріңізге сәйкес жазбалар табылмады',
			},
		},
		agentStatusSelect: {
			pauseCausePopup: {
				title: 'Пауза себебін таңдау',
				min: 'Мин',
				unlimited: 'Шексіз',
			},
			statusSelectErrorPopup: {
				title: 'Назар аударыңыз',
				message:
					'Операторлардың паузаға шығу шегі асып кетті. Қазір пауза мүмкін емес.',
			},
			activityTypePopup: {
				title: 'Әрекет түрін таңдаңыз',
				defaultOption: 'Стандартты онлайн',
			},
		},
		pdfGeneration: {
			generationStarted: 'Сіздің PDF файлыңыз жасалуда…',
		},
		saveFailedPopup: {
			title: 'Сақтау сәтсіз',
			label: 'Бір нәрсе дұрыс болмады, қайталап көріңіз',
			exportToJson: 'JSON форматында экспорттау',
		},
		downloadAction: {
			audioRecordings: 'Аудиожазбалар',
			videoRecordings: 'Бейнежазбалар',
			screenRecordings: 'Экран жазбалары',
			transcriptions: 'Транскрипциялар',
		},
		filters: {
			datetime: {
				[RelativeDatetimeValue.Today]: 'Бүгін',
				[RelativeDatetimeValue.ThisWeek]: 'Осы апта',
				[RelativeDatetimeValue.ThisMonth]: 'Осы ай',
				[RelativeDatetimeValue.Custom]: 'Жеке күн аралығы',
			},
			andMore: 'және тағы {count}',
			addFilter: ({ linked }) => {
				return `${linked('reusable.add')} ${linked(
					'reusable.filter',
				).toLowerCase()}`;
			},
			filterName: ({ linked }) => {
				// because filter select has a 'column' label now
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
			action: 'Амал',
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
			rated: 'Бағалалған',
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
			showEmptyAmdResult: 'Бос жазбаларды көрсету',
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
			scorecard: 'Сауалнама',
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
				preset: 'Алдын ала орнату | Алдын ала орнатулар',
				overwritePresetTitle: 'Бұл атаумен алдын ала орнату бар.',
				overwritePresetText: 'Оны ауыстырғыңыз келе ме?',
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
			selectedItemsLabel: 'элемент таңдалды',
		},
		callVisualization: {
			hold: 'Ұстап тұру | Ұстап тұру',
			comment: 'Түсініктеме | Түсініктемелер',
			noAudio: 'Қоңыраудың аудиожазбасы жоқ',
			recordingDeleted: 'Өкінішке қарай, қоңырау жазбасы жойылды',
			addNote: 'Түсініктеме қосу',
			noteText: 'Түсініктеме мәтіні',
			changeNoteRange: 'Түсініктеме ауқымын өзгерту',
			created: 'Құрылды',
			edited: 'Өңделді',
			editSuccessful: 'Өңдеу сәтті',
			errorEditing: 'Өңдеу қатесі',
			noTranscript: 'Файлдың транскрипциясы жоқ',
			transcribingInProgress:
				'Файл транскрипциялануда. Бір минуттан кейін бетті жаңартыңыз.',
		},
		stt: {
			downloadTxt: 'TXT жүктеп алу',
			transcribe: 'Транскриберлеу',
			transcriptionError: 'Транскрибирлеуде қате орын алды',
		},
	},
	systemNotifications: {
		download: {
			inProgress: 'Жүктеу жүріп жатыр. Жүктелген жазбалар: {loaded}/{total}.',
			inProgressCount: 'Жүктеу жүріп жатыр. Жүктелген жазбалар: {count}',
			success: 'Сәтті жүктелді',
			successWithSkipped:
				'Жүктеу аяқталды. Өткізіп жіберілген файлдар: {count}.',
		},
		import: {
			inProgress:
				'Импорттау жүріп жатыр. Импортталған жазбалар: {loaded}/{total}.',
			success: 'Сәтті импортталды',
		},
		success: {
			update: ({ named }) => `${named('entity').toLowerCase()} жаңартылды`,
			create: ({ named }) => `${named('entity').toLowerCase()} сақталды`,
			delete: ({ named }) => `${named('entity').toLowerCase()} жойылды`,
		},
		warnings: {
			passwordExpirationMessageDays:
				'Сіздің құпия сөзіңіз {amount} күннен кейін мерзімі аяқталады',
			passwordExpirationMessageHours:
				'Сіздің құпия сөзіңіз {amount} сағаттан аз уақыттан кейін мерзімі аяқталады',
			licenseExpirationSoonMessage:
				'Сіздің лицензия {name} {amount} күннен кейін мерзімі аяқталады',
			licenseExpirationMessage: 'Сіздің лицензия {name} мерзімі аяқталды',
			tokenExpirationSoonMessage:
				'“{name}” токенінің мерзімі {amount} күннен кейін аяқталады',
			tokenExpirationLessThanDayMessage:
				'“{name}” токенінің мерзімі 1 күннен аз уақытта аяқталады',
			tokenExpirationMessage: '“{name}” токенінің мерзімі аяқталды',
		},
	},
	errorNotifications: {
		downloadFailed: 'Деректерді жүктеу мүмкін болмады. Қайталап көріңіз.',
		importFailed: 'Деректерді импорттау мүмкін болмады. Қайталап көріңіз.',
		websocketDisconnect: 'WebSocket қосылымы үзілді. Бетті қайта жүктеңіз.',
		chatHistoryApi: 'Чат тарихын жүктеу кезінде қате орын алды',
		markChatProcessed: 'Чатты "Жабылған" күйіне ауыстыру сәтсіз аяқталды',
		chunkLoadError:
			'Бетті жүктеу мүмкін болмады. Бетті жаңартыңыз немесе кейінірек қайталап көріңіз.',
	},
	connectionQuality: {
		high: 'Желі сапасы отличная.',
		medium: 'Кідіріс болуы мүмкін, желіні тексеріңіз.',
		low: 'Желі сапасы нашар, желіні тексеріңіз.',
	},
};
