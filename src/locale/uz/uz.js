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
		comment: 'Izoh',
		replace: 'Almashtirish',
		download: 'Yuklab olish',
		history: 'Tarix',
		filter: ({ plural }) =>
			plural([
				'Filter',
				'Filterlar',
			]),
		total: 'Jami',
		ok: 'Ok',
		object: 'Obyekt',
		save: 'Saqlash',
		saveAs: 'Boshqa nom bilan saqlash',
		saved: 'Saqlandi',
		send: "Jo'natish",
		sendMessage: 'Xabar yuborish',
		start: 'Boshlash',
		close: 'Yopish',
		add: "Qo'shish",
		cancel: 'Bekor qilish',
		import: 'Import',
		export: 'Eksport',
		true: 'Ha',
		title: 'Sarlavha',
		position: "O'rin",
		delete: "O'chirish",
		search: 'Qidirish',
		open: 'Ochish',
		openInHistory: 'Tarixda ochish',
		name: 'Nomi',
		expand: 'Kengaytirish',
		collapse: 'Yigʻish',
		generate: 'Generatsiya',
		from: 'Dan',
		to: 'Gacha',
		today: 'Bugun',
		clear: 'Tozalash',
		tts: 'Matnni ovozga aylantirish',
		state: 'Holat',
		status: 'Holat',
		refresh: 'Yangilash',
		retry: 'Qayta urinish',
		downloadAll: 'Hammasini yuklab olish',
		warning: 'Ogohlantirish',
		doNotSave: 'Saqlamaslik',
		required: 'Majburiy',
		copy: 'Nusxa olish',
		new: 'Yangi',
		createdAt: 'Yaratilgan sana',
		createdBy: 'Yaratgan',
		modifiedAt: "O'zgartirilgan sana",
		modifiedBy: "O'zgartirgan",
		general: 'Umumiy',
		generalInfo: "Umumiy ma'lumot",
		all: 'Barcha {entity}',
		upload: 'Yuklash',
		edit: 'Tahrirlash',
		back: 'Orqaga',
		step: 'Qadam { count }',
		more: "Ko'proq",
		read: "O'qish",
		create: 'Yaratish',
		update: 'Yangilash',
		draggable: 'Sudraluvchi',
		empty: "Bo'sh",
		unassigned: 'Tayinlanmagan',
		showUnassigned: "Tayinlanmaganlarni ko'rsatish",
		group: 'Guruh',
		dateTime: 'Sana va vaqt',
		updatedBy: (/*{ named }*/) => {
			return 'Tahrirlangan';
		},
		check: 'Tekshirish',
	},
	// yak zhe ya zaebalsya povtoriaty odni i ti sami slova!!!!
	vocabulary: {
		apply: "Qo'llash",
		language: 'Til',
		voice: 'Ovoz',
		format: 'Format',
		text: 'Matn',
		yes: 'Ha',
		no: "Yo'q",
		description: 'Tavsif',
		login: 'Kirish',
		host: 'Host',
		time: 'Vaqt',
		channel: 'Kanal | Kanallar',
		file: 'Fayl | Fayllar',
		logout: 'Chiqish',
		priority: 'Muhimlik | Muhimliklar',
		color: 'Rang',
		variables: "O'zgaruvchi | O'zgaruvchilar",
		type: 'Tur',
		tag: 'Teg | Teglar',
		output: 'Chiqish | Chiqishlar',
		values: 'Qiymat | Qiymatlar',
		keys: 'Kalit | Kalitlar',
		duration: 'Davomiyligi',
		reset: "Qayta o'rnatish",
		errors: 'Xato | Xatolar',
		labels: 'Yorliq | Yorliqlar',
		permissions: 'Ruxsat | Ruxsatlar',
		options: 'Parametr | Parametrlar',
		emails: 'Email | Emaillar',
		phones: 'Telefon | Telefonlar',
		messaging: 'Xabar yuborish',
		emptyResultSearch: 'Qidiruv natija bermadi',
		contact: 'Kontakt | Kontaktlar',
		column: 'Ustun | Ustunlar',
		notification: 'Bildirishnoma | Bildirishnomalar',
		screencast: 'Ekran yozuvi',
		password: 'Parol',
		number: 'Raqam',
		expireAt: 'Muddati',
		destination: 'Manzil',
		utilizationProgress: 'Foydalanish bosqichi',
		settings: 'Sozlamalar',
	},
	// date-related texts
	date: {
		sec: 'Soniya',
		timezone: 'Vaqt mintaqasi | Vaqt mintaqalari',
	},
	// locales, related to user access, permissions, etc.
	access: {
		ObAC: 'Operatsiyalar orqali boshqariladigan',
		RbAC: 'Yozuvlar orqali boshqariladigan',
		operations: 'Operatsiyalar',
		rbacDefault: 'Standart yozuvga asoslangan kirish',
		accessMode: {
			[AccessMode.Forbidden]: 'Taqiqlangan',
			[AccessMode.Allow]: 'Ruxsat etilgan',
			[AccessMode.Manage]: 'Delegatsiya bilan ruxsat etilgan',
		},
	},
	// describes Webitel system entities
	objects: {
		team: 'Jamoa | Jamoalar',
		supervisor: 'Nazoratchi | Nazoratchilar',
		auditor: 'Auditor | Auditorlar',
		region: 'Viloyat | Viloyatlar',
		communicationType: 'Aloqa turi | Aloqa turlari',
		interactionType: {
			interactionType: 'Muloqot turi',
			[ChannelType.Call]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Call}`),
			[ChannelType.Chat]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Chat}`),
			[ChannelType.Email]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Email}`),
		},
		interactionStatus: {
			interactionStatus: ({ linked }) => linked('reusable.status'),
			[InteractionStatus.NotEvaluated]: 'Baholanmagan',
			[InteractionStatus.Pending]: 'Kutilmoqda',
			[InteractionStatus.Skipped]: "O'tkazib yuborilgan",
			[InteractionStatus.Completed]: 'Baholangan',
		},
		interactionHandledBy: {
			interactionHandledBy: "Xizmat ko'rsatgan",
			[InteractionHandledBy.Agent]: 'Agent',
			[InteractionHandledBy.Bot]: 'Bot',
			[InteractionHandledBy.Ivr]: 'IVR',
		},
		interaction: {
			dueDate: 'Muddat',
			ratedAt: 'Baholangan sana',
			skippedAt: "O'tkazib yuborilgan sana",
			skippedBy: "Kim o'tkazib yubordi",
			messages: 'Xabarlar',
			firstResponse: 'Birinchi javob',
		},
		grantee: 'Huquq oluvchi | Huquq oluvchilar',
		grantor: 'Huquq beruvchi | Huquq beruvchilar',
		role: 'Rol | Rollar',
		user: 'Foydalanuvchi | Foydalanuvchilar',
		list: "Ro'yxat | Ro'yxatlar",
		contact: 'Kontakt | Kontaktlar',
		case: 'Murojaat | Murojaatlar',
		calendar: 'Taqvim | Taqvimlar',
		direction: "Yo'nalish",
		gateway: 'Gateway | Gatewaylar',
		hangupCause: 'Uzilish sababi',
		hasOption: 'Variantlari bor',
		hasRecording: 'Yozuv',
		amdResult: 'AMD natijasi',
		ratedBy: 'Baholagan',
		talkDuration: 'Suhbat davomiyligi',
		totalDuration: 'Umumiy davomiyligi',
		transcription: 'Transkriptsiya',
		attachment: 'Ilova | Ilovalar',
		owner: 'Egasi | Egalari',
		skill: 'Konikma | Konikmalar',
		customization: {
			customization: 'Maxsuslash | Maxsuslashlar',
		},
		customLookup: {
			customLookup: 'Maxsuslash | Maxsuslashlar',
		},
		chatGateway: 'Chat shlyuzi | Chat shlyuzlari',
		chat: {
			chat: 'Chat | Chatlar',
			draftPlaceholder: 'Xabar yozing...',
		},
		queue: {
			progressiveCount: 'Progressiv qo‘ng‘iroqlar soni',
			queue: 'Navbat | Navbatlar',
			queueType: 'Navbat turi | Navbat turlari',
			type: {
				[QueueType.INBOUND_QUEUE]: 'Kiruvchi navbat',
				[QueueType.OFFLINE_QUEUE]: 'Oflayn navbat',
				[QueueType.OUTBOUND_IVR_QUEUE]: 'Chiquvchi IVR navbati',
				[QueueType.PREDICTIVE_DIALER]: 'Predictive dialer',
				[QueueType.PROGRESSIVE_DIALER]: 'Progressive dialer',
				[QueueType.PREVIEW_DIALER]: 'Preview dialer',
				[QueueType.CHAT_INBOUND_QUEUE]: 'Chat navbati',
				[QueueType.INBOUND_JOB_QUEUE]: 'Kiruvchi vazifalar navbati',
				[QueueType.OUTBOUND_JOB_QUEUE]: 'Chiquvchi vazifalar navbati',
			},
		},
		agent: {
			agent: 'Agent | Agentlar',
			status: {
				[AgentStatus.Online]: 'Onlayn',
				[AgentStatus.Pause]: 'Pauza',
				[AgentStatus.Offline]: 'Oflayn',
				[snakeToCamel(AgentStatus.BreakOut)]: 'Tanaffus',
			},
		},
		bucket: 'Bucket | Buckets',
		joinedAt: "Qo'shilgan sana",
		leavingAt: 'Chiqilgan sana',
		offeringAt: 'Taklif qilingan sana',
		startedAt: 'Boshlanish',
		userStatus: {
			userStatus: 'Foydalanuvchi holati',
			[UserStatus.Active]: 'Faol',
			[UserStatus.Deactivated]: 'Faolsizlantirilgan',
		},
		triggerJobState: {
			[EngineTriggerJobState.Idle]: 'Uzilgan',
			[EngineTriggerJobState.Active]: 'Aktiv',
			[EngineTriggerJobState.Done]: 'Bajarildi',
			[EngineTriggerJobState.Error]: 'Xato',
		},
		stopCause: {
			stopCause: 'Tugatish sababi',
			abandoned: 'Abandoned',
			timeout: 'Vaqt',
			cancel: 'Bekor qilish',
			success: 'Muvaffaqiyatli',
			failed: 'Yaroqsiz',
			missed: 'Bekor qilindi',
			expired: 'Yaroqli',
			canceledByTimeout: 'Vaqt tugashi sababli bekor qilindi',
		},
		memberPriority: 'Prioritet',
		attempts: 'Urinishlar',
		callReportingResult: {
			result: 'Natija',
			abandoned: 'Bekor qilindi',
			cancel: 'Bekor qilindi',
			success: 'Muvaffaqiyatli',
			failed: 'Yaroqsiz',
			missed: 'Bekor qilindi',
			timeout: 'Vaqt',
			endless: 'Cheksiz',
			transferred: 'Uzatilgan',
			shutdown: 'Oʻchirish',
		},
		flow: {
			name: 'Oqim sxemasi | Oqim sxemalari',
			type: {
				[EngineRoutingSchemaType.Chat]: 'Chat',
				[EngineRoutingSchemaType.Voice]: 'Ovozli',
				[EngineRoutingSchemaType.Service]: 'Xizmat',
				[EngineRoutingSchemaType.Processing]: 'Shakllar',
				[EngineRoutingSchemaType.Default]: 'Turi yo‘q',
			},
		},
		messengers: {
			[ChatGatewayProvider.TELEGRAM_BOT]: 'Telegram Bot',
			[ChatGatewayProvider.TELEGRAM_APP]: 'Telegram Ilova',
			[ChatGatewayProvider.MESSENGER]: 'Meta',
			[ChatGatewayProvider.VIBER]: 'Viber',
			[ChatGatewayProvider.WEBCHAT]: 'Veb chat',
			[ChatGatewayProvider.INFOBIP]: 'Infobip',
			[ChatGatewayProvider.CUSTOM]: 'Maxsus chat shlyuzi',
			[ChatGatewayProvider.PORTAL]: 'Portal',
		},
		quickReplies: {
			quickReplies: 'Tezkor javob | Tezkor javoblar',
			quickRepliesEmpty: 'Hali tezkor javoblar mavjud emas',
		},
		screenRecordings: 'Ekran yozuvi | Ekran yozuvlari',
		screenshots: 'Ekran rasmi | Ekran rasmlari',
		agentPdfs: {
			pdfs: 'PDF | PDFs',
			preview: "Ko'rib chiqish",
			status: {
				[WebitelMediaExporterExportStatus.Pending]: 'Kutilmoqda',
				[WebitelMediaExporterExportStatus.Processing]: 'Ishlanmoqda',
				[WebitelMediaExporterExportStatus.Done]: 'Tayyor',
				[WebitelMediaExporterExportStatus.Failed]: 'Xatolik',
			},
		},
		importCSV: 'CSV import qilish',
		CSV: {
			skipHeaders: 'Sarlavhalarni o‘tkazib yuborish',
			charSet: 'Belgilar to‘plami',
			separator: 'Ajratgich',
			CSVColumn: 'CSV ustuni',
			fieldName: 'Maydon nomi',
			clearMember: 'A’zoni tozalash',
		},
	},
	channel: {
		state: {
			[ChannelState.Waiting]: 'Kutmoqda',
			[ChannelState.Distribute]: 'Taqsimlanmoqda',
			[ChannelState.Offering]: 'Taklif qilinmoqda',
			[ChannelState.Answered]: 'Javob berildi',
			[ChannelState.Active]: 'Faol',
			[ChannelState.Bridged]: 'Ulangan',
			[ChannelState.Hold]: 'Ushlab turilgan',
			[ChannelState.Missed]: "O'tkazib yuborilgan",
			[snakeToCamel(ChannelState.WrapTime)]: 'Yakuniy vaqt',
			[ChannelState.Processing]: 'Qayta ishlanmoqda',
			[ChannelState.Transfer]: "O'tkazish",
		},
		type: {
			[ChannelType.Call]: "Qo'ng'iroq",
			[ChannelType.Email]: 'Email',
			[ChannelType.Chat]: 'Chat',
			[ChannelType.Job]: 'Vazifa',
			[ChannelType.OutCall]: "Chiqish qo'ng'irog'i",
		},
	},
	calls: {
		direction: {
			[CallDirection.Inbound]: 'Kiruvchi',
			[CallDirection.Outbound]: 'Chiquvchi',
		},
		connectionQuality: {
			high: 'Tarmoq sifati aʼlo',
			medium: 'Tarmoq sifati barqaror emas',
			low: 'Tarmoq sifati past',
		},
	},
	cases: {
		status: 'Holat',
		source: 'Manba',
		author: 'Muallif',
		reporter: 'Xabar beruvchi',
		impacted: "Ta'sirlangan",
		assignee: 'Ijrochi',
		groupPerformers: 'Guruh',
		reason: 'Sabab | Sabablar',
		rating: 'Reyting',
		service: 'Xizmat | Xizmatlar',
		selectAService: 'Xizmatni tanlang',
		appliedSLA: "Qo'llanilgan SLA",
		appliedCondition: "Qo'llanilgan shart",
		reactionTime: 'Javob vaqti',
		resolutionTime: 'Hal qilish vaqti',
		actualReactionTime: 'Haqiqiy javob vaqti',
		actualResolutionTime: 'Haqiqiy hal qilish vaqti',
	},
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
						'Maxsuslashlar', // dont use linked: objects.customLookup.customLookup, coz "linked" doesnt support pluralization
				},
			},
		},
		[WtApplication.Agent]: {
			name: 'Agent ish joyi',
		},
		[WtApplication.Audit]: {
			name: 'Audit',
			sections: {
				[AuditorSections.Scorecards]: 'Baholash varaqalari',
				[AuditorSections.Interactions]: "O'zaro aloqalar",
			},
		},
		[WtApplication.Crm]: {
			name: 'CRM',
			sections: {
				[CrmSections.Contacts]: 'Kontaktlar',
				[CrmSections.Cases]: 'Murojaatlar',
				[CrmSections.Priorities]: 'Muhimliklar',
				[CrmSections.CloseReasonGroups]: 'Yopish sabablari',
				[CrmSections.Statuses]: 'Holatlar',
				[CrmSections.Slas]: 'SLA',
				[CrmSections.ServiceCatalogs]: 'Xizmatlar katalogi',
				[CrmSections.Sources]: 'Murojaat manbalari',
				[CrmSections.ContactGroups]: 'Kontakt guruhlari',
			},
		},
		[WtApplication.History]: {
			name: "Qo'ng'iroqlar tarixi",
		},
		[WtApplication.Analytics]: {
			name: "Ma'lumotlarni vizualizatsiya qilish",
		},
		[WtApplication.Supervisor]: {
			name: 'Nazoratchi ish joyi',
			sections: {
				[SupervisorSections.Queues]: 'Navbatlar',
				[SupervisorSections.Agents]: 'Agentlar',
				[SupervisorSections.ActiveCalls]: "Faol qo'ng'iroqlar",
			},
		},
		[WtApplication.Admin]: {
			name: 'Admin',
			sections: {
				[AdminSections.Users]: 'Foydalanuvchilar',
				[AdminSections.License]: 'Litsenziyalar',
				[AdminSections.Devices]: 'Qurilmalar',
				[AdminSections.Flow]: 'Oqim sxemalari',
				[AdminSections.Dialplan]: "Qo'ng'iroqlar rejasi",
				[AdminSections.Gateways]: 'Shlyuzlar',
				[AdminSections.Chatplan]: 'Chat rejasi',
				[AdminSections.ChatGateways]: 'Chat shlyuzlari',
				[AdminSections.Skills]: "Agent ko'nikmalari",
				[AdminSections.Buckets]: 'Savatlar',
				[AdminSections.Media]: 'Media fayllar',
				[AdminSections.ShiftTemplates]: 'Smena shablonlari',
				[AdminSections.Blacklist]: "Ro'yxatlar",
				[AdminSections.Calendars]: 'Taqvimlar',
				[AdminSections.Regions]: 'Joylashuvlar',
				[AdminSections.Communications]: 'Aloqa turlari',
				[AdminSections.PauseCause]: 'Tanaffus sabablari',
				[AdminSections.Agents]: 'Agentlar',
				[AdminSections.Teams]: 'Jamoalar',
				[AdminSections.Resources]: 'Resurslar',
				[AdminSections.ResourceGroups]: 'Resurs guruhlari',
				[AdminSections.Queues]: 'Navbatlar',
				[AdminSections.Storage]: 'Saqlash',
				[AdminSections.StoragePolicies]: 'Saqlash siyosatlari',
				[AdminSections.CognitiveProfiles]: 'Kognitiv profillar',
				[AdminSections.EmailProfiles]: 'Email profillar',
				[AdminSections.SingleSignOn]: 'Yagona kirish',
				[AdminSections.ImportCsv]: 'CSV fayldan import',
				[AdminSections.Triggers]: 'Triggerlar',
				[AdminSections.Media]: 'Media fayllar',
				[AdminSections.Roles]: 'Rollar',
				[AdminSections.Objects]: 'Obyektlar',
				[AdminSections.Changelogs]: "O'zgarishlar jurnali",
				[AdminSections.Configuration]: 'Konfiguratsiya',
				[AdminSections.GlobalVariables]: "Global o'zgaruvchilar",
				[AdminSections.QuickReplies]: 'Tezkor javoblar',
				[AdminSections.ActivityTypes]: 'Faoliyat turlari',
			},
		},
		[WtApplication.Wfm]: {
			name: 'Ishchi kuchini boshqarish',
			sections: {
				[WfmSections.Agents]: 'Agentlar',
				[WfmSections.Schedules]: 'Jadvalar',
				[WfmSections.ForecastCalculation]: 'Prognozni hisoblash',
				[WfmSections.ShiftTemplates]: 'Smena shablonlari',
				[WfmSections.PauseTemplates]: 'Pauza shablonlari',
				[WfmSections.WorkingConditions]: 'Ish sharoitlari',
			},
		},
		[WtApplication.Meet]: {
			theCameraIsTurnedOff: 'Kamera o‘chirilgan',
			theCallIsOnHold: 'Kutishda',
		},
	},
	validation: {
		hourRange: "Soatlar 00 dan 23 gacha bo'lishi kerak",
		timerangeEndNotEqualStart:
			"Tugash vaqti boshlanish vaqtiga teng bo'lishi mumkin emas",
		timerangeStartLessThanEnd:
			'"Dan" vaqti "Gacha" vaqtidan kech bo\'lishi mumkin emas',
		timerangeNotIntersect:
			"Bir kundagi vaqt oralig'lari bir-biriga kesilib o'tmasligi kerak",
		required: "Maydon to'ldirilishi shart",
		numeric: "Raqam bo'lishi kerak",
		email: "Email ko'rinishida bo'lishi kerak",
		gatewayHostValidator: "IPv4 yoki FQDN ko'rinishida bo'lishi kerak",
		sipAccountValidator: "SIP akkaunt ko'rinishida bo'lishi kerak",
		ipValidator: "IPv4 ko'rinishida bo'lishi kerak",
		macValidator: "MAC ko'rinishida bo'lishi kerak",
		minValue: ({ named }) => {
			let text = "Qiymat dan kam bo'lmasligi kerak";
			if (named('min') != null) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxValue: ({ named }) => {
			let text = "Qiymat dan ko'p bo'lmasligi kerak";
			if (named('max') != null) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		minLength: ({ named }) => {
			let text = "Uzunlik dan kam bo'lmasligi kerak";
			if (named('min')) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxLength: ({ named }) => {
			let text = "Uzunlik dan ko'p bo'lmasligi kerak";
			if (named('max')) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		sameAs: "Noto'g'ri parol",
		requiredArrayValue: "Massiv bo'sh bo'lmasligi kerak",
		url: "URL ko'rinishida bo'lishi kerak",
		websocketValidator: "WebSocket url ko'rinishida bo'lishi kerak",
		isRegExpMatched: 'Parol quyidagi formatga mos kelishi kerak:',
		regExpValidator: 'Ushbu muntazam ifoda yaroqsiz',
		domainValidator: "Noto'g'ri domen",
		decimalValidator:
			"O'nlik son aniqlik darajasi { count } tadan oshmasligi kerak",
		latinWithNumber:
			"Kod faqat harflar (A-Z, a-z) va raqamlar (0-9) dan iborat bo'lishi va harf bilan boshlanishi kerak",
		integer: "Maydon faqat butun sonlardan iborat bo'lishi kerak",
		nameAlreadyInUse: 'Ushbu nom allaqachon mavjud',
		phoneNumberSymbolsValidator:
			"Raqamda faqat harflar (a-z, A-Z), raqamlar (0-9) va quyidagi belgilar bo'lishi mumkin: +, -, _, ., !, ~, *, ', (, )",
		sipPasswordSymbolsValidator:
			"Parol maxsus belgilar va bo'sh joylarni o'z ichiga olishi mumkin emas",
		loginValidator: () => `Loginni ism${'@'}domen formatida kiriting`,
		metaApiVersion: "vXX.X formatida bo'lishi kerak (masalan, v24.0)",
	},
	webitelUI: {
		debugRecorder: {
			chipTitle:
				"Nosozliklarni tuzatish uchun yozib olish yoqilgan. Amallarni ko'rish uchun bosing.",
			title: 'Nosozliklarni tuzatish uchun yozib olish',
			recordingOn: 'Yozib olish yoqilgan.',
			summary: 'Hodisalar: {count}, {since} dan beri.',
			download: 'Arxivni yuklab olish',
			stop: "To'xtatish va ma'lumotlarni o'chirish…",
			confirm:
				"Yozib olish barcha Webitel ilovalarida to'xtaydi va yozilgan hamma narsa o'chiriladi. Bu amalni bekor qilib bo'lmaydi. Agar arxiv qo'llab-quvvatlash xizmatiga kerak bo'lsa, avval uni yuklab oling.",
			confirmDelete: "O'chirish va to'xtatish",
			cancel: 'Bekor qilish',
			preparing: 'Arxiv tayyorlanmoqda…',
			deleting: "O'chirilmoqda…",
			failed:
				"Bajarilmadi. Qayta urinib ko'ring yoki konsoldagi webitelDebug dan foydalaning.",
			stopped:
				"Nosozliklarni tuzatish uchun yozib olish to'xtatildi, yozilgan ma'lumotlar o'chirildi.",
			signInToDownload:
				'Arxivni yuklab olish uchun yozib olish olib borilgan foydalanuvchi sifatida kiring.',
			chipTitleArchive:
				"Nosozliklarni tuzatish uchun yozib olish to'xtatildi. Arxivni yuklab olish yoki o'chirish uchun bosing.",
			ended:
				"Yozib olish to'xtatildi. Arxiv siz uni o'chirguningizcha saqlanadi.",
			deleteData: "Ma'lumotlarni o'chirish…",
			confirmArchive:
				"Yozib olingan hamma narsa o'chiriladi. Buni bekor qilib bo'lmaydi. Agar qo'llab-quvvatlash xizmatiga kerak bo'lsa, avval arxivni yuklab oling.",
			delete: "O'chirish",
			deleted: "Yozib olingan ma'lumotlar o'chirildi.",
		},
		searchBar: {
			placeholder: 'Qidirish',
			settingsHint: 'Qidirish rejimi',
			variableSearchHint: 'So\'rov formati: "kalit=qiymat"',
		},
		timepicker: {
			day: 'Kun:',
			hour: 'Soat:',
			min: 'Min:',
			sec: 'Sek:',
		},
		datetimepicker: {
			lastHour: 'Oxirgi soat',
			lastDay: 'Oxirgi kun',
		},
		pagination: {
			sizeText: 'Sahifadagi qatorlar soni:',
			prev: 'Oldingi',
			next: 'Keyingi',
		},
		appNavigator: {
			title: 'Webitel ilovalari',
			admin: 'Admin',
			agent: 'Agent',
			supervisor: 'Nazoratchi',
			audit: 'Audit',
			history: 'Tarix',
			grafana: 'Grafana',
			crm: 'CRM',
			wfm: 'WFM',
		},
		headerActions: {
			account: 'Hisob',
			docs: 'Hujjatlar',
			settings: 'Sozlamalar',
			logout: 'Chiqish',
			buildVersion: 'Versiya',
		},
		tableActions: {
			filterReset: 'Filterlarni tozalash',
			columnSelect: 'Ustunlarni tanlash',
			refreshTable: 'Jadvalni yangilash',
			expandFilters: 'Filterlarni kengaytirish',
		},
		tableColumnSelect: {
			title: "Ko'rinadigan ustunlarni tanlash",
		},
		statusSelect: {
			online: 'Onlayn',
			pause: 'Pauza',
			offline: 'Oflayn',
			breakOut: 'Tanaffus',
		},
		iconAction: {
			hints: {
				[IconAction.DELETE]: ({ linked }) => linked('reusable.delete'),
				[IconAction.EDIT]: ({ linked }) => linked('reusable.edit'),
				[IconAction.ADD]: ({ linked }) => linked('reusable.add'),
				[IconAction.HISTORY]: ({ linked }) => linked('reusable.history'),
				[IconAction.DOWNLOAD]: ({ linked }) => linked('reusable.download'),
				[IconAction.DOWNLOAD_PDF]: 'PDF yuklab olish',
				[IconAction.FILTERS]: ({ linked }) => linked('reusable.filter'),
				[IconAction.COLUMNS]: 'Ustunlarni tanlang',
				[IconAction.VARIABLES]: "O'zgaruvchilar ustunlarini tanlash",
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
					return `${linked('reusable.add')} kontaktlar`;
				},
				[IconAction.CHAT]: ({ linked }) => linked('objects.chat.chat'),
				[IconAction.SORT]: ({ named }) => {
					const order = named('order');
					if (order === SortSymbols.ASC) return 'Oʻsish tartibida saralash';
					if (order === SortSymbols.DESC) return 'Kamayish tartibida saralash';
					return 'Saralash';
				},
				[IconAction.UPLOAD]: ({ linked }) => linked('reusable.upload'),
				[IconAction.LOGOUT]: 'Seanslarni tugatish',
			},
		},
		errorPages: {
			goBack: 'Orqaga qaytish',
			page403: {
				title: 'Ruxsat rad etildi',
				text: "Kechirasiz, sizda ushbu sahifani ko'rish uchun yetarli huquqlar yo'q.",
			},
			page404: {
				title: "Siz adashganga o'xshaysiz",
				text: 'Kechirasiz, siz xohlagan sahifani topa olmadik.',
			},
		},
		copyAction: {
			copy: 'Nusxa olish',
			copied: 'Nusxa olindi!',
		},
		password: {
			hashHint:
				"Qiymatni o'zgartirmoqchi bo'lsangiz (yoki yangi qo'shmoqchi bo'lsangiz) bo'sh maydonga qo'yilsin. Bo'sh maydonga qo'yilsa, qiymat o'zgarishi qoladi",
		},
		auditForm: {
			question: 'Mezon',
			option: 'Variant | Variantlar',
			score: 'Ball | Ballar',
			addQuestion: "Mezon qo'shish",
			addGroup: "Guruh qo'shish",
			groupName: 'Guruh nomi',
			dropCriteriaHint:
				"Mezonlarni shu yerga torting yoki MEZON QO'SHISH tugmasini bosing.",
			noCriteria: 'Hozircha mezonlar yo‘q',
			answerType: 'Javob turi',
			type: {
				options: 'Variantlar',
				score: 'Ball',
				yes: '"Ha" ni tanlash',
			},
			criticalViolation: 'Jiddiy buzilish',
			allowNa: {
				label: 'N/A',
				hint: "Ushbu mezonni qo'llanilmaydi deb belgilashga imkon beradi. U ballga ham, maksimal ballga ham hisoblanmaydi.",
			},
			clearSelection: 'Tanlovni tozalash',
			validations: {
				noNegativeMaxScore: "Maksimal ball 0 dan kam bo'lmasligi kerak.",
				noNegativeOptions:
					"Kamida bitta variantning bali 0 dan kam bo'lmasligi kerak.",
			},
			weight: {
				label: 'Vazn',
				hint: "Yakuniy natijada ballni ko'paytiradi. Standart qiymat 1: 5 ball 5 sifatida hisoblanadi. Vazn 2 bo'lsa, xuddi shu ball 10 sifatida hisoblanadi va mezonning maksimumi ham ikki barobar oshadi.",
			},
			requireComment: {
				label: 'Majburiy izoh',
				scoreLabel: 'Ball ≤ bo‘lsa, majburiy izoh',
				criticalViolationHint: 'Jiddiy qoidabuzarliklar uchun izoh majburiy.',
			},
		},
		deleteConfirmationPopup: {
			title: "O'chirishni tasdiqlang",
			askingAlert:
				"{subject}ni o'chirishni xohlaysizmi? Bu amalni qaytarib bo'lmaydi.",
			tableAskingAlert:
				"{count} ta yozuvni o'chirishni xohlaysizmi? | {count} ta yozuvni o'chirishni xohlaysizmi?",
			deleteAll: 'HAMMASI',
		},
		saveCopy: {
			title: 'Nusxasini saqlash',
			successNotification: 'Nusxa saqlandi!',
		},
		dummy: {
			text: "Hali yozuvlar yo'q",
		},
		empty: {
			text: {
				empty: "Hali yozuvlar yo'q",
				filters: 'Afsuski, sizning mezonlaringizga mos yozuvlar topilmadi',
			},
		},
		agentStatusSelect: {
			pauseCausePopup: {
				title: 'Tanaffus sababini tanlang',
				min: 'Min',
				unlimited: 'Cheklanmagan',
			},
			statusSelectErrorPopup: {
				title: 'Diqqat',
				message:
					'Agentlarning tanaffusga chiqish limiti oshib ketdi. Hozir tanaffus imkonsiz.',
			},
			activityTypePopup: {
				title: 'Faoliyat turini tanlang',
				defaultOption: 'Standart onlayn',
			},
		},
		pdfGeneration: {
			generationStarted: 'Sizning PDF faylingiz yaratilmoqda…',
		},
		saveFailedPopup: {
			title: 'Saqlash muvaffaqiyatsiz tugadi',
			label: "Xatolik yuz berdi, iltimos qayta urinib ko'ring",
			exportToJson: 'JSONga eksport qilish',
		},
		downloadAction: {
			audioRecordings: 'Audio yozuvlar',
			videoRecordings: 'Video yozuvlar',
			screenRecordings: 'Ekran yozuvlari',
			transcriptions: 'Transkriptsiyalar',
		},
		filters: {
			datetime: {
				[RelativeDatetimeValue.Today]: 'Bugun',
				[RelativeDatetimeValue.ThisWeek]: 'Ushbu hafta',
				[RelativeDatetimeValue.ThisMonth]: 'Ushbu oy',
				[RelativeDatetimeValue.Custom]: "Boshqa sana oralig'i",
			},
			andMore: 'va yana {count}',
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
			action: 'Amal',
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
			rated: 'Baholangan',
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
			showEmptyAmdResult: "Bo'shlarni ko'rsatish",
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
			scorecard: 'Baholash varaqasi',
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
				preset: 'Andoza | Andozalar',
				overwritePresetTitle: 'Bu nomdagi andoza allaqachon mavjud.',
				overwritePresetText: 'Uni almashtirmoqchimisiz?',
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
			selectedItemsLabel: 'ta element tanlandi',
		},
		callVisualization: {
			hold: 'Kutish | Kutish',
			comment: 'Izoh | Izohlar',
			noAudio: 'Qo‘ng‘iroqning audio yozuvi yo‘q',
			recordingDeleted: 'Afsuski, qo‘ng‘iroq yozuvi o‘chirilgan',
			addNote: 'Izoh qo‘shish',
			noteText: 'Izoh matni',
			changeNoteRange: 'Izoh oralig‘ini o‘zgartirish',
			created: 'Yaratildi',
			edited: 'Tahrirlandi',
			editSuccessful: 'Tahrirlash muvaffaqiyatli',
			errorEditing: 'Tahrirlash xatosi',
			noTranscript: 'Fayl transkriptsiyasi yo‘q',
			transcribingInProgress:
				'Fayl transkriptsiya qilinmoqda. Bir daqiqadan so‘ng sahifani yangilang.',
		},
		stt: {
			downloadTxt: 'TXT yuklab olish',
			transcribe: 'Transkriptsiya qilish',
			transcriptionError: 'Transkriptsiya qilishda xatolik yuz berdi',
		},
	},
	systemNotifications: {
		download: {
			inProgress: 'Yuklab olinmoqda. Yuklangan yozuvlar: {loaded}/{total}.',
			inProgressCount: 'Yuklab olinmoqda. Yuklangan yozuvlar: {count}',
			success: 'Muvaffaqiyatli yuklab olindi',
			successWithSkipped:
				'Yuklab olish yakunlandi. O‘tkazib yuborilgan fayllar: {count}.',
		},
		import: {
			inProgress:
				'Import qilinmoqda. Import qilingan yozuvlar: {loaded}/{total}.',
			success: 'Muvaffaqiyatli import qilindi',
		},
		success: {
			update: ({ named }) => `${named('entity').toLowerCase()} yangilandi`,
			create: ({ named }) => `${named('entity').toLowerCase()} saqlandi`,
			delete: ({ named }) => `${named('entity').toLowerCase()} o'chirildi`,
		},
		warnings: {
			passwordExpirationMessageDays:
				'Parolingiz {amount} kundan keyin amal qilishdan chiqadi',
			passwordExpirationMessageHours:
				'Parolingiz {amount} soatdan kam vaqtdan keyin amal qilishdan chiqadi',
			licenseExpirationSoonMessage:
				'Litsenziyangiz {name} {amount} kundan keyin amal qilishdan chiqadi',
			licenseExpirationMessage: 'Litsenziyangiz {name} amal qilishdan chiqdi',
			tokenExpirationSoonMessage:
				'“{name}” tokenining amal qilish muddati {amount} kundan keyin tugaydi',
			tokenExpirationLessThanDayMessage:
				'“{name}” tokenining amal qilish muddati 1 kundan kamroq vaqtda tugaydi',
			tokenExpirationMessage: '“{name}” tokenining amal qilish muddati tugadi',
		},
	},
	errorNotifications: {
		downloadFailed: 'Ma’lumotlarni yuklab bo‘lmadi. Qaytadan urinib ko‘ring.',
		importFailed:
			'Ma’lumotlarni import qilib bo‘lmadi. Qaytadan urinib ko‘ring.',
		websocketDisconnect:
			'WebSocket ulanishi uzildi. Iltimos, sahifani qayta yuklang.',
		chatHistoryApi: 'Chat tarixini yuklashda xatolik yuz berdi',
		markChatProcessed: 'Chatni "Yopilgan" holatiga o\'tkazib bo\'lmadi',
		chunkLoadError:
			'Sahifani yuklab bo‘lmadi. Sahifani yangilang yoki keyinroq urinib ko‘ring.',
	},
	connectionQuality: {
		high: "A'lo tarmoq sifati.",
		medium: "Kechikishlar bo'lishi mumkin, tarmoqni tekshiring.",
		low: 'Tarmoq sifati past, tarmoqni tekshiring.',
	},
};
