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
	reusable: {
		comment: 'Comentario',
		replace: 'Reemplazar',
		download: 'Descargar',
		history: 'Historial',
		filter: ({ plural }) =>
			plural([
				'Filtro',
				'Filtros',
			]),
		total: 'Total',
		ok: 'Aceptar',
		object: 'Objeto',
		save: 'Guardar',
		saveAs: 'Guardar como',
		saved: 'Guardado',
		send: 'Enviar',
		sendMessage: 'Enviar mensaje',
		start: 'Iniciar',
		close: 'Cerrar',
		add: 'Añadir',
		cancel: 'Cancelar',
		import: 'Importar',
		export: 'Exportar',
		true: 'Verdadero',
		title: 'Título',
		position: 'Posición',
		delete: 'Eliminar',
		search: 'Buscar',
		open: 'Abrir',
		openInHistory: 'Abrir en Historial',
		name: 'Nombre',
		expand: 'Expandir',
		collapse: 'Colapsar',
		generate: 'Generar',
		from: 'Desde',
		to: 'Hasta',
		today: 'Hoy',
		clear: 'Borrar',
		tts: 'Texto a Voz',
		state: 'Estado',
		status: 'Estado',
		refresh: 'Actualizar',
		retry: 'Reintentar',
		downloadAll: 'Descargar todo',
		warning: 'Advertencia',
		doNotSave: 'No guardar',
		required: 'Requerido',
		copy: 'Copiar',
		new: 'Nuevo',
		createdAt: 'Creado el',
		createdBy: 'Creado por',
		modifiedAt: 'Modificado el',
		modifiedBy: 'Modificado por',
		general: 'General',
		generalInfo: 'Información general',
		all: 'Todos {entity}',
		upload: 'Subir',
		edit: 'Editar',
		back: 'Atrás',
		step: 'Paso { count }',
		more: 'Más',
		read: 'Leer',
		create: 'Crear',
		update: 'Actualizar',
		draggable: 'Arrastrable',
		empty: 'Vacío',
		unassigned: 'Sin asignar',
		showUnassigned: 'Mostrar sin asignar',
		group: 'Grupo',
		dateTime: 'Fecha y hora',
		updatedBy: (/*{ named }*/) => {
			return 'Editado';
		},
		check: 'Comprobar',
	},
	vocabulary: {
		apply: 'Aplicar',
		language: 'Idioma',
		voice: 'Voz',
		format: 'Formato',
		text: 'Texto',
		yes: 'Sí',
		no: 'No',
		description: 'Descripción',
		login: 'Iniciar sesión',
		host: 'Host',
		time: 'Tiempo',
		channel: 'Canal | Canales',
		file: 'Archivo | Archivos',
		logout: 'Cerrar sesión',
		priority: 'Prioridad | Prioridades',
		color: 'Color',
		variables: 'Variable | Variables',
		type: 'Tipo',
		tag: 'Etiqueta | Etiquetas',
		output: 'Salida | Salidas',
		values: 'Valor | Valores',
		keys: 'Clave | Claves',
		duration: 'Duración',
		reset: 'Restablecer',
		errors: 'Error | Errores',
		labels: 'Etiqueta | Etiquetas',
		permissions: 'Permiso | Permisos',
		options: 'Opción | Opciones',
		emails: 'Correo electrónico | Correos electrónicos',
		phones: 'Teléfono | Teléfonos',
		messaging: 'Mensajería',
		emptyResultSearch: 'Tu búsqueda no produjo resultados',
		contact: 'Contacto | Contactos',
		column: 'Columna | Columnas',
		notification: 'Notificación | Notificaciones',
		screencast: 'Videotutorial de pantalla',
		password: 'Contraseña',
		number: 'Número',
		expireAt: 'Expira en',
		destination: 'Destino',
		utilizationProgress: 'Progreso de utilización',
		settings: 'Configuración',
	},
	date: {
		sec: 'Seg',
		timezone: 'Zona horaria | Zonas horarias',
	},
	access: {
		ObAC: 'Administrado por operaciones',
		RbAC: 'Administrado por registros',
		operations: 'Operaciones',
		rbacDefault: 'Acceso basado en registros predeterminado',
		accessMode: {
			[AccessMode.Forbidden]: 'Prohibido',
			[AccessMode.Allow]: 'Permitir',
			[AccessMode.Manage]: 'Permitir con delegación',
		},
	},
	objects: {
		team: 'Equipo | Equipos',
		supervisor: 'Supervisor | Supervisores',
		auditor: 'Auditor | Auditores',
		region: 'Región | Regiones',
		communicationType: 'Tipo de comunicación | Tipos de comunicación',
		interactionType: {
			interactionType: 'Tipo de interacción',
			[ChannelType.Call]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Call}`),
			[ChannelType.Chat]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Chat}`),
			[ChannelType.Email]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Email}`),
		},
		interactionStatus: {
			interactionStatus: ({ linked }) => linked('reusable.status'),
			[InteractionStatus.NotEvaluated]: 'No evaluado',
			[InteractionStatus.Pending]: 'Pendiente',
			[InteractionStatus.Skipped]: 'Omitido',
			[InteractionStatus.Completed]: 'Evaluado',
		},
		interactionHandledBy: {
			interactionHandledBy: 'Atendido por',
			[InteractionHandledBy.Agent]: 'Agente',
			[InteractionHandledBy.Bot]: 'Bot',
			[InteractionHandledBy.Ivr]: 'IVR',
		},
		interaction: {
			dueDate: 'Fecha límite',
			ratedAt: 'Fecha de evaluación',
			skippedAt: 'Fecha de omisión',
			skippedBy: 'Omitido por',
			messages: 'Mensajes',
			firstResponse: 'Primera respuesta',
		},
		grantee: 'Beneficiario | Beneficiarios',
		grantor: 'Otorgante | Otorgantes',
		role: 'Rol | Roles',
		user: 'Usuario | Usuarios',
		list: 'Lista | Listas',
		contact: 'Contacto | Contactos',
		case: 'Caso | Casos',
		customLookup: {
			customLookup: 'Búsqueda personalizada | Búsquedas personalizadas',
		},
		calendar: 'Calendario | Calendarios',
		direction: 'Dirección',
		gateway: 'Gateway | Gateways',
		hangupCause: 'Causa de colgado',
		hasOption: 'Tiene opción',
		hasRecording: 'Grabación',
		amdResult: 'Resultado AMD',
		ratedBy: 'Calificado por',
		talkDuration: 'Duración de la conversación',
		totalDuration: 'Duración total',
		transcription: 'Transcripción',
		attachment: 'Adjunto | Adjuntos',
		owner: 'Propietario | Propietarios',
		skill: 'Habilidad | Habilidades',
		customization: {
			customization: 'Personalización | Personalizaciones',
		},
		chatGateway: 'Pasarela de chat | Pasarelas de chat',
		chat: {
			chat: 'Chat | Chats',
			draftPlaceholder: 'Escribe un mensaje...',
		},
		queue: {
			progressiveCount: 'Contador de llamadas progresivas',
			queue: 'Cola | Colas',
			queueType: 'Tipo de cola | Tipos de colas',
			type: {
				[QueueType.INBOUND_QUEUE]: 'Cola entrante',
				[QueueType.OFFLINE_QUEUE]: 'Cola sin conexión',
				[QueueType.OUTBOUND_IVR_QUEUE]: 'Cola IVR saliente',
				[QueueType.PREDICTIVE_DIALER]: 'Marcador predictivo',
				[QueueType.PROGRESSIVE_DIALER]: 'Marcador progresivo',
				[QueueType.PREVIEW_DIALER]: 'Marcador de vista previa',
				[QueueType.CHAT_INBOUND_QUEUE]: 'Cola de chat',
				[QueueType.INBOUND_JOB_QUEUE]: 'Cola de tareas entrantes',
				[QueueType.OUTBOUND_JOB_QUEUE]: 'Cola de tareas salientes',
			},
		},
		agent: {
			agent: 'Agente | Agentes',
			status: {
				[AgentStatus.Online]: 'En línea',
				[AgentStatus.Pause]: 'Pausa',
				[AgentStatus.Offline]: 'Desconectado',
				[snakeToCamel(AgentStatus.BreakOut)]: 'Descanso',
			},
		},
		bucket: 'Caja | Cajas',
		joinedAt: 'Unido el',
		leavingAt: 'Abandonado el',
		offeringAt: 'Ofertado el',
		startedAt: 'Inicio',
		userStatus: {
			userStatus: 'Estado del usuario',
			[UserStatus.Active]: 'Activo',
			[UserStatus.Deactivated]: 'Desactivado',
		},
		triggerJobState: {
			[EngineTriggerJobState.Idle]: 'Inactivo',
			[EngineTriggerJobState.Active]: 'Activo',
			[EngineTriggerJobState.Done]: 'Hecho',
			[EngineTriggerJobState.Error]: 'Error',
		},
		stopCause: {
			stopCause: 'Causa de finalización',
			abandoned: 'Abandonado',
			timeout: 'Tiempo de espera',
			cancel: 'Cancelar',
			success: 'Éxito',
			failed: 'Fallido',
			missed: 'Perdido',
			expired: 'Expirado',
			canceledByTimeout: 'Cancelado por tiempo de espera',
		},
		memberPriority: 'Prioridad',
		attempts: 'Intentos',
		callReportingResult: {
			result: 'Resultado',
			abandoned: 'Abandonado',
			cancel: 'Cancelar',
			success: 'Éxito',
			failed: 'Fallido',
			missed: 'Perdido',
			timeout: 'Tiempo de espera',
			endless: 'Sin fin',
			transferred: 'Transferido',
			shutdown: 'Apagado',
		},
		flow: {
			name: 'Esquema de flujo | Esquemas de flujo',
			type: {
				[EngineRoutingSchemaType.Chat]: 'Chat',
				[EngineRoutingSchemaType.Voice]: 'Voz',
				[EngineRoutingSchemaType.Service]: 'Servicio',
				[EngineRoutingSchemaType.Processing]: 'Formularios',
				[EngineRoutingSchemaType.Default]: 'Sin tipo',
			},
		},
		messengers: {
			[ChatGatewayProvider.TELEGRAM_BOT]: 'Bot de Telegram',
			[ChatGatewayProvider.TELEGRAM_APP]: 'App de Telegram',
			[ChatGatewayProvider.MESSENGER]: 'Meta',
			[ChatGatewayProvider.VIBER]: 'Viber',
			[ChatGatewayProvider.WEBCHAT]: 'Chat web',
			[ChatGatewayProvider.INFOBIP]: 'Infobip',
			[ChatGatewayProvider.CUSTOM]: 'Gateway de chat personalizado',
			[ChatGatewayProvider.PORTAL]: 'Portal',
		},
		quickReplies: {
			quickReplies: 'Respuesta rápida | Respuestas rápidas',
			quickRepliesEmpty: 'Aún no hay respuestas rápidas',
		},
		screenRecordings: 'Grabación de pantalla | Grabaciones de pantalla',
		screenshots: 'Captura de pantalla | Capturas de pantalla',
		agentPdfs: {
			pdfs: 'PDF | PDFs',
			status: {
				[WebitelMediaExporterExportStatus.Pending]: 'Pendiente',
				[WebitelMediaExporterExportStatus.Processing]: 'Procesando',
				[WebitelMediaExporterExportStatus.Done]: 'Hecho',
				[WebitelMediaExporterExportStatus.Failed]: 'Error',
			},
		},
		importCSV: 'Importar CSV',
		CSV: {
			skipHeaders: 'Omitir encabezados',
			charSet: 'Conjunto de caracteres',
			separator: 'Separador',
			CSVColumn: 'Columna CSV',
			fieldName: 'Nombre del campo',
			clearMember: 'Eliminar miembro',
		},
	},
	channel: {
		state: {
			[ChannelState.Waiting]: 'En espera',
			[ChannelState.Distribute]: 'Distribuyendo',
			[ChannelState.Offering]: 'Ofreciendo',
			[ChannelState.Answered]: 'Respondido',
			[ChannelState.Active]: 'Activo',
			[ChannelState.Bridged]: 'Puenteado',
			[ChannelState.Hold]: 'En espera',
			[ChannelState.Missed]: 'Perdido',
			[snakeToCamel(ChannelState.WrapTime)]: 'Tiempo de cierre',
			[ChannelState.Processing]: 'Procesando',
			[ChannelState.Transfer]: 'Transferir',
		},
		type: {
			[ChannelType.Call]: 'Llamada',
			[ChannelType.Email]: 'Correo electrónico',
			[ChannelType.Chat]: 'Chat',
			[ChannelType.Job]: 'Tarea',
			[ChannelType.OutCall]: 'Llamada saliente',
		},
	},
	calls: {
		direction: {
			[CallDirection.Inbound]: 'Entrante',
			[CallDirection.Outbound]: 'Saliente',
		},
		connectionQuality: {
			high: 'Excelente calidad de red',
			medium: 'Calidad de red inestable',
			low: 'Mala calidad de red',
		},
	},
	cases: {
		status: 'Estado',
		source: 'Fuente',
		author: 'Autor',
		reporter: 'Informante',
		impacted: 'Afectado',
		assignee: 'Asignado',
		groupPerformers: 'Grupo',
		reason: 'Razón | Razones',
		rating: 'Calificación',
		service: 'Servicio | Servicios',
		selectAService: 'Seleccionar un servicio',
		appliedSLA: 'SLA aplicado',
		appliedCondition: 'Condición aplicada',
		reactionTime: 'Tiempo de reacción',
		resolutionTime: 'Tiempo de resolución',
		actualReactionTime: 'Tiempo de reacción real',
		actualResolutionTime: 'Tiempo de resolución real',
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
						': Búsquedas personalizadas', // dont use linked: objects.customLookup.customLookup, coz "linked" doesnt support pluralization
				},
			},
		},
		[WtApplication.Agent]: {
			name: 'Espacio de trabajo del agente',
		},
		[WtApplication.Audit]: {
			name: 'Auditoría',
			sections: {
				[AuditorSections.Scorecards]: 'Hojas de puntuación',
				[AuditorSections.Interactions]: 'Interacciones',
			},
		},
		[WtApplication.Crm]: {
			name: 'CRM',
			sections: {
				[CrmSections.Contacts]: 'Contactos',
				[CrmSections.Cases]: 'Casos',
				[CrmSections.Priorities]: 'Prioridades',
				[CrmSections.CloseReasonGroups]: 'Razones de cierre',
				[CrmSections.Statuses]: 'Estados',
				[CrmSections.Slas]: 'SLA',
				[CrmSections.ServiceCatalogs]: 'Catálogos de servicios',
				[CrmSections.Sources]: 'Fuentes de casos',
				[CrmSections.ContactGroups]: 'Grupos de contactos',
			},
		},
		[WtApplication.History]: {
			name: 'Historial de llamadas',
		},
		[WtApplication.Analytics]: {
			name: 'Herramienta de visualización de datos',
		},
		[WtApplication.Supervisor]: {
			name: 'Espacio de trabajo del supervisor',
			sections: {
				[SupervisorSections.Queues]: 'Colas',
				[SupervisorSections.Agents]: 'Agentes',
				[SupervisorSections.ActiveCalls]: 'Llamadas activas',
			},
		},
		[WtApplication.Admin]: {
			name: 'Administrador',
			sections: {
				[AdminSections.Users]: 'Usuarios',
				[AdminSections.License]: 'Licencias',
				[AdminSections.Devices]: 'Dispositivos',
				[AdminSections.Flow]: 'Esquemas de flujo',
				[AdminSections.Dialplan]: 'Planes de marcación',
				[AdminSections.Gateways]: 'Gateways',
				[AdminSections.Chatplan]: 'Planes de chat',
				[AdminSections.ChatGateways]: 'Gateways de chat',
				[AdminSections.Skills]: 'Habilidades del agente',
				[AdminSections.Buckets]: 'Cubetas',
				[AdminSections.Media]: 'Archivos multimedia',
				[AdminSections.ShiftTemplates]: 'Plantillas de turno',
				[AdminSections.Blacklist]: 'Listas',
				[AdminSections.Calendars]: 'Calendarios',
				[AdminSections.Regions]: 'Ubicaciones',
				[AdminSections.Communications]: 'Tipos de comunicación',
				[AdminSections.PauseCause]: 'Causas de pausa',
				[AdminSections.Agents]: 'Agentes',
				[AdminSections.Teams]: 'Equipos',
				[AdminSections.Resources]: 'Recursos',
				[AdminSections.ResourceGroups]: 'Grupos de recursos',
				[AdminSections.Queues]: 'Colas',
				[AdminSections.Storage]: 'Almacenamiento',
				[AdminSections.StoragePolicies]: 'Políticas de almacenamiento',
				[AdminSections.CognitiveProfiles]: 'Perfiles cognitivos',
				[AdminSections.EmailProfiles]: 'Perfiles de correo electrónico',
				[AdminSections.SingleSignOn]: 'Inicio de sesión único',
				[AdminSections.ImportCsv]: 'Importaciones de CSV desde archivo',
				[AdminSections.Triggers]: 'Disparadores',
				[AdminSections.Media]: 'Archivos multimedia',
				[AdminSections.Roles]: 'Roles',
				[AdminSections.Objects]: 'Objetos',
				[AdminSections.Changelogs]: 'Registro de cambios',
				[AdminSections.Configuration]: 'Configuración',
				[AdminSections.GlobalVariables]: 'Variables globales',
				[AdminSections.QuickReplies]: 'Respuestas rápidas',
				[AdminSections.ActivityTypes]: 'Tipos de actividad',
			},
		},
		[WtApplication.Wfm]: {
			name: 'Gestión de la fuerza laboral',
			sections: {
				[WfmSections.Agents]: 'Agentes',
				[WfmSections.Schedules]: 'Horarios',
				[WfmSections.ForecastCalculation]: 'Cálculo de pronóstico',
				[WfmSections.ShiftTemplates]: 'Plantillas de turno',
				[WfmSections.PauseTemplates]: 'Plantillas de pausa',
				[WfmSections.WorkingConditions]: 'Condiciones de trabajo',
			},
		},
		[WtApplication.Meet]: {
			theCameraIsTurnedOff: 'La cámara está apagada',
			theCallIsOnHold: 'En espera',
		},
	},
	validation: {
		hourRange: 'Las horas deben estar entre 00 y 23',
		timerangeEndNotEqualStart:
			'La hora de fin no puede ser igual a la hora de inicio',
		timerangeStartLessThanEnd:
			'La hora "Desde" no puede ser posterior a "Hasta"',
		timerangeNotIntersect:
			'Los intervalos de tiempo del mismo día no pueden superponerse',
		required: 'Campo requerido',
		numeric: 'Debe ser numérico',
		email: 'Debe parecer un correo electrónico',
		gatewayHostValidator: 'Debe parecer una IPv4 o FQDN',
		sipAccountValidator: 'Debe parecer una cuenta SIP',
		ipValidator: 'Debe parecer una IPv4',
		macValidator: 'Debe parecer una MAC',
		minValue: ({ named }) => {
			let text = 'El valor no debe ser menor que';
			if (named('min') != null) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxValue: ({ named }) => {
			let text = 'El valor no debe ser mayor que';
			if (named('max') != null) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		minLength: ({ named }) => {
			let text = 'La longitud no debe ser menor que';
			if (named('min')) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxLength: ({ named }) => {
			let text = 'La longitud no debe ser mayor que';
			if (named('max')) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		sameAs: 'Contraseña incorrecta',
		requiredArrayValue: 'El arreglo no debe estar vacío',
		url: 'Debe parecer una URL',
		websocketValidator: 'Debe parecer una URL de WebSocket',
		isRegExpMatched: 'La contraseña debe coincidir con la expresión regular:',
		regExpValidator: 'Esta expresión regular no es válida',
		domainValidator: 'Dominio incorrecto',
		decimalValidator:
			'La precisión decimal no debe ser mayor a { count } lugares',
		latinWithNumber:
			'El código debe contener solo letras (A-Z, a-z) y números (0-9), y debe comenzar con una letra',
		integer: 'El campo debe contener solo números enteros',
		nameAlreadyInUse: 'Este nombre ya está en uso',
		phoneNumberSymbolsValidator:
			"El número solo puede contener letras (a-z, A-Z), números (0-9) y los símbolos: +, -, _, ., !, ~, *, ', (, )",
		sipPasswordSymbolsValidator:
			'La contraseña no puede contener símbolos especiales ni espacios',
		loginValidator: () =>
			`Introduzca el inicio de sesión en el formato nombre${'@'}dominio`,
		metaApiVersion: 'Debe tener el formato vXX.X (por ejemplo, v24.0)',
	},
	webitelUI: {
		debugRecorder: {
			chipTitle:
				'La grabación de depuración está activada. Haga clic para ver las opciones.',
			title: 'Grabación de depuración',
			recordingOn: 'La grabación está activada.',
			summary: '{count} eventos desde {since}.',
			download: 'Descargar archivo',
			stop: 'Detener y eliminar datos…',
			confirm:
				'La grabación se detiene en todas las aplicaciones de Webitel y se elimina todo lo grabado. Esta acción no se puede deshacer. Si el soporte necesita el archivo, descárguelo primero.',
			confirmDelete: 'Eliminar y detener',
			cancel: 'Cancelar',
			preparing: 'Preparando el archivo…',
			deleting: 'Eliminando…',
			failed: 'Error. Inténtelo de nuevo o use webitelDebug en la consola.',
			stopped: 'Grabación de depuración detenida, datos grabados eliminados.',
			signInToDownload:
				'Inicie sesión con el usuario que hizo la grabación para descargar el archivo.',
			chipTitleArchive:
				'La grabación de depuración se ha detenido. Haga clic para descargar o eliminar el archivo.',
			ended:
				'La grabación se ha detenido. El archivo se conserva hasta que lo elimine.',
			deleteData: 'Eliminar datos…',
			confirmArchive:
				'Se eliminará todo lo grabado. No se puede deshacer. Descargue primero el archivo si el soporte lo necesita.',
			delete: 'Eliminar',
			deleted: 'Datos grabados eliminados.',
		},
		searchBar: {
			placeholder: 'Buscar',
			settingsHint: 'Modo de búsqueda',
			variableSearchHint: 'Formato de consulta: "clave=valor"',
		},
		timepicker: {
			day: 'Día:',
			hour: 'Hora:',
			min: 'Min:',
			sec: 'Seg:',
		},
		datetimepicker: {
			lastHour: 'Última hora',
			lastDay: 'Último día',
		},
		pagination: {
			sizeText: 'Filas por página:',
			prev: 'Anterior',
			next: 'Siguiente',
		},
		appNavigator: {
			title: 'Aplicaciones Webitel',
			admin: 'Administrador',
			agent: 'Agente',
			supervisor: 'Supervisor',
			audit: 'Auditoría',
			history: 'Historial',
			grafana: 'Grafana',
			crm: 'CRM',
			wfm: 'WFM',
		},
		headerActions: {
			account: 'Cuenta',
			docs: 'Documentos',
			settings: 'Configuración',
			logout: 'Cerrar sesión',
			buildVersion: 'Versión de compilación',
		},
		tableActions: {
			filterReset: 'Restablecer filtros',
			columnSelect: 'Seleccionar columnas',
			refreshTable: 'Actualizar tabla',
			expandFilters: 'Expandir filtros',
		},
		tableColumnSelect: {
			title: 'Seleccionar columnas visibles',
		},
		statusSelect: {
			online: 'En línea',
			pause: 'Pausa',
			offline: 'Desconectado',
			breakOut: 'Descanso',
		},
		iconAction: {
			hints: {
				[IconAction.DELETE]: ({ linked }) => linked('reusable.delete'),
				[IconAction.EDIT]: ({ linked }) => linked('reusable.edit'),
				[IconAction.ADD]: ({ linked }) => linked('reusable.add'),
				[IconAction.HISTORY]: ({ linked }) => linked('reusable.history'),
				[IconAction.DOWNLOAD]: ({ linked }) => linked('reusable.download'),
				[IconAction.DOWNLOAD_PDF]: 'Descargar PDF',
				[IconAction.FILTERS]: ({ linked }) => linked('reusable.filter'),
				[IconAction.COLUMNS]: 'Seleccionar columnas',
				[IconAction.VARIABLES]: 'Seleccionar columnas de variables',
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
					if (order === SortSymbols.ASC) return 'Orden ascendente';
					if (order === SortSymbols.DESC) return 'Orden descendente';
					return 'Ordenar';
				},
				[IconAction.UPLOAD]: ({ linked }) => linked('reusable.upload'),
				[IconAction.LOGOUT]: 'Finalizar sesiones',
			},
		},
		errorPages: {
			goBack: 'Volver',
			page403: {
				title: 'Acceso denegado',
				text: 'Lo sentimos, no tienes suficientes privilegios para ver esta página.',
			},
			page404: {
				title: 'Parece que estás perdido',
				text: 'Lo sentimos, no podemos encontrar la página que deseas.',
			},
		},
		copyAction: {
			copy: 'Copiar',
			copied: '¡Copiado al portapapeles!',
		},
		password: {
			hashHint:
				'Ingrese el valor solo si desea editarlo (o crear uno nuevo). El campo vacío dejará el valor sin cambios',
		},
		auditForm: {
			question: 'Criterio',
			option: 'Opción | Opciones',
			score: 'Puntuación | Puntuaciones',
			addQuestion: 'Añadir criterio',
			addGroup: 'Añadir grupo',
			groupName: 'Nombre del grupo',
			dropCriteriaHint:
				'Arrastre los criterios aquí o haga clic en AÑADIR CRITERIO.',
			noCriteria: 'Aún no hay criterios',
			answerType: 'Tipo de respuesta',
			type: {
				options: 'Opciones',
				score: 'Puntuación',
				yes: 'Seleccionar "Sí"',
			},
			criticalViolation: 'Violación crítica',
			allowNa: {
				label: 'N/A',
				hint: 'Permite marcar este criterio como No aplicable. No se tendrá en cuenta en la puntuación ni en la puntuación máxima.',
			},
			clearSelection: 'Limpiar selección',
			validations: {
				noNegativeMaxScore: 'La puntuación máxima debe ser 0 o superior.',
				noNegativeOptions:
					'Al menos una opción debe tener una puntuación de 0 o superior.',
			},
			weight: {
				label: 'Peso',
				hint: 'Multiplica la puntuación en el total. Por defecto es 1: una puntuación de 5 cuenta como 5. Con peso 2, la misma puntuación cuenta como 10, y el máximo del criterio también se duplica.',
			},
			requireComment: {
				label: 'Comentario obligatorio',
				scoreLabel: 'Comentario obligatorio si la puntuación es ≤',
				criticalViolationHint:
					'Se requiere un comentario para las infracciones críticas.',
			},
		},
		deleteConfirmationPopup: {
			title: 'Confirmar eliminación',
			askingAlert:
				'¿Estás seguro de que quieres eliminar {subject}? Esta acción no se puede deshacer.',
			tableAskingAlert:
				'¿Estás seguro de que quieres\n eliminar {count} registro? | ¿Estás seguro de que quieres\n eliminar {count} registros?',
			deleteAll: 'TODO',
		},
		saveCopy: {
			title: 'Guardar una copia',
			successNotification: '¡Copia guardada!',
		},
		dummy: {
			text: 'Aún no hay registros',
		},
		empty: {
			text: {
				empty: 'Aún no hay registros',
				filters:
					'Desafortunadamente, ningún registro coincide con tus criterios',
			},
		},
		agentStatusSelect: {
			pauseCausePopup: {
				title: 'Seleccionar una causa de pausa',
				min: 'Min',
				unlimited: 'Ilimitado',
			},
			statusSelectErrorPopup: {
				title: 'Atención',
				message:
					'Se ha excedido el límite de agentes para tomar una pausa. La pausa no está disponible en este momento.',
			},
			activityTypePopup: {
				title: 'Selecciona el tipo de actividad',
				defaultOption: 'Estándar en línea',
			},
		},
		pdfGeneration: {
			generationStarted: 'Su archivo PDF se está creando…',
		},
		saveFailedPopup: {
			title: 'Error al guardar',
			label: 'Algo salió mal, por favor intenta de nuevo',
			exportToJson: 'Exportar a JSON',
		},
		downloadAction: {
			audioRecordings: 'Grabaciones de audio',
			videoRecordings: 'Grabaciones de vídeo',
			screenRecordings: 'Grabaciones de pantalla',
			transcriptions: 'Transcripciones',
		},
		filters: {
			datetime: {
				[RelativeDatetimeValue.Today]: 'Hoy',
				[RelativeDatetimeValue.ThisWeek]: 'Esta semana',
				[RelativeDatetimeValue.ThisMonth]: 'Este mes',
				[RelativeDatetimeValue.Custom]: 'Rango de fechas personalizado',
			},
			andMore: 'y {count} más',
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
			action: 'Operación',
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
			rated: 'Calificado',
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
			showEmptyAmdResult: 'Mostrar vacíos',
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
			scorecard: 'Hoja de puntuación',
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
				preset: 'Preset | Presets',
				overwritePresetTitle: 'Ya existe un preset con este nombre.',
				overwritePresetText: '¿Quieres reemplazarlo?',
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
			selectedItemsLabel: 'elementos seleccionados',
		},
		callVisualization: {
			hold: 'Espera | Esperas',
			comment: 'Nota | Notas',
			noAudio: 'No hay grabación de llamada',
			recordingDeleted:
				'Lamentablemente, la grabación de la llamada fue eliminada',
			addNote: 'Añadir nota',
			noteText: 'Texto de la nota',
			changeNoteRange: 'Cambiar el rango de la nota',
			created: 'Creado',
			edited: 'Editado',
			editSuccessful: 'Edición exitosa',
			errorEditing: 'Error de edición',
			noTranscript: 'No hay transcripción para este archivo',
			transcribingInProgress:
				'La transcripción está en progreso. Por favor, actualice la página en un minuto.',
		},
		stt: {
			downloadTxt: 'Descargar TXT',
			transcribe: 'Transcribir',
			transcriptionError:
				'Hubo un error durante la transcripción de la llamada',
		},
	},
	systemNotifications: {
		download: {
			inProgress: 'Descarga en curso. Registros descargados: {loaded}/{total}.',
			inProgressCount: 'Descarga en curso. Registros descargados: {count}',
			success: 'Descargado correctamente',
			successWithSkipped: 'Descarga completada. Archivos omitidos: {count}.',
		},
		import: {
			inProgress:
				'Importación en curso. Registros importados: {loaded}/{total}.',
			success: 'Importado correctamente',
		},
		success: {
			update: ({ named }) =>
				`El ${named('entity').toLowerCase()} fue actualizado`,
			create: ({ named }) => `El ${named('entity').toLowerCase()} fue guardado`,
			delete: ({ named }) =>
				`El ${named('entity').toLowerCase()} fue eliminado`,
		},
		warnings: {
			passwordExpirationMessageDays: 'Tu contraseña expirará en {amount} días',
			passwordExpirationMessageHours:
				'Tu contraseña expirará en menos de {amount} horas',
			licenseExpirationSoonMessage:
				'Tu licencia {name} expirará en {amount} días',
			licenseExpirationMessage: 'Tu licencia {name} ha expirado',
			tokenExpirationSoonMessage:
				'El token “{name}” expirará en {amount} día | El token “{name}” expirará en {amount} días',
			tokenExpirationLessThanDayMessage:
				'El token “{name}” expirará en menos de 1 día',
			tokenExpirationMessage: 'El token “{name}” ha expirado',
		},
	},
	errorNotifications: {
		downloadFailed: 'No se pudieron cargar los datos. Inténtelo de nuevo.',
		importFailed: 'No se pudieron importar los datos. Inténtelo de nuevo.',
		websocketDisconnect:
			'Conexión WebSocket perdida. Por favor, recargue la página.',
		chatHistoryApi: 'Hubo un error al cargar el historial del chat',
		markChatProcessed: 'Error al mover el chat a "Cerrado"',
		chunkLoadError:
			'No se pudo cargar la página. Recargue la página o inténtelo más tarde.',
	},
	connectionQuality: {
		high: 'Excelente calidad de red.',
		medium: 'Puede haber retrasos, compruebe su red.',
		low: 'La calidad de red es deficiente, compruebe su red.',
	},
};
