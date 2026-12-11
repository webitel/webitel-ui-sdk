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
		comment: 'Bình luận',
		replace: 'Thay thế',
		download: 'Tải xuống',
		history: 'Lịch sử',
		filter: ({ plural }) =>
			plural([
				'Bộ lọc',
				'Các bộ lọc',
			]),
		total: 'Tổng cộng',
		ok: 'Đồng ý',
		object: 'Đối tượng',
		save: 'Lưu',
		saveAs: 'Lưu như',
		saved: 'Đã lưu',
		send: 'Gửi',
		sendMessage: 'Gửi tin nhắn',
		start: 'Bắt đầu',
		close: 'Đóng',
		add: 'Thêm',
		cancel: 'Hủy',
		import: 'Nhập',
		export: 'Xuất',
		true: 'Đúng',
		title: 'Tiêu đề',
		position: 'Vị trí',
		delete: 'Xóa',
		search: 'Tìm kiếm',
		open: 'Mở',
		openInHistory: 'Mở trong lịch sử',
		name: 'Tên',
		expand: 'Mở rộng',
		collapse: 'Thu gọn',
		generate: 'Tạo',
		from: 'Từ',
		to: 'Đến',
		today: 'Hôm nay',
		clear: 'Xóa',
		tts: 'Chuyển văn bản thành giọng nói',
		state: 'Trạng thái',
		status: 'Trạng thái',
		refresh: 'Làm mới',
		retry: 'Thử lại',
		downloadAll: 'Tải xuống tất cả',
		warning: 'Cảnh báo',
		doNotSave: 'Không lưu',
		required: 'Bắt buộc',
		copy: 'Sao chép',
		new: 'Mới',
		createdAt: 'Tạo lúc',
		createdBy: 'Tạo bởi',
		modifiedAt: 'Sửa lúc',
		modifiedBy: 'Sửa bởi',
		general: 'Chung',
		generalInfo: 'Thông tin chung',
		all: 'Tất cả {entity}',
		upload: 'Tải lên',
		edit: 'Sửa',
		back: 'Quay lại',
		step: 'Bước { count }',
		more: 'Thêm',
		read: 'Đọc',
		create: 'Tạo mới',
		update: 'Cập nhật',
		draggable: 'Có thể kéo thả',
		empty: 'Trống',
		unassigned: 'Chưa được gán',
		showUnassigned: 'Hiển thị chưa được gán',
		group: 'Nhóm',
		dateTime: 'Ngày & giờ',
		updatedBy: (/*{ named }*/) => {
			return 'Đã sửa';
		},
		check: 'Kiểm tra',
	},
	// yak zhe ya zaebalsya povtoriaty odni i ti sami slova!!!!
	vocabulary: {
		apply: 'Áp dụng',
		language: 'Ngôn ngữ',
		voice: 'Giọng nói',
		format: 'Định dạng',
		text: 'Văn bản',
		yes: 'Có',
		no: 'Không',
		description: 'Mô tả',
		login: 'Đăng nhập',
		host: 'Máy chủ',
		time: 'Thời gian',
		channel: 'Kênh | Các kênh',
		file: 'Tệp | Tập',
		logout: 'Đăng xuất',
		priority: 'Mức độ ưu tiên | Mức độ ưu tiên',
		color: 'Màu sắc',
		variables: 'Biến | Các biến',
		type: 'Loại',
		tag: 'Thẻ | Các thẻ',
		output: 'Đầu ra | Các đầu ra',
		values: 'Giá trị | Các giá trị',
		keys: 'Khóa | Các khóa',
		duration: 'Thời lượng',
		reset: 'Đặt lại',
		errors: 'Lỗi | Các lỗi',
		labels: 'Nhãn | Các nhãn',
		permissions: 'Quyền | Các quyền',
		options: 'Tùy chọn | Các tùy chọn',
		emails: 'Email | Các email',
		phones: 'Điện thoại | Các điện thoại',
		messaging: 'Nhắn tin',
		emptyResultSearch: 'Không tìm thấy kết quả nào',
		contact: 'Liên hệ | Các liên hệ',
		column: 'Cột | Các cột',
		notification: 'Thông báo | Các thông báo',
		screencast: 'Ghi màn hình',
		password: 'Mật khẩu',
		number: 'Số',
		expireAt: 'Hết hạn',
		destination: 'Điểm đến',
		utilizationProgress: 'Tiến độ sử dụng',
		settings: 'Cài đặt',
	},
	// date-related texts
	date: {
		sec: 'Giây',
		timezone: 'Múi giờ | Các múi giờ',
	},
	// locales, related to user access, permissions, etc.
	access: {
		ObAC: 'Quản lý theo thao tác',
		RbAC: 'Quản lý theo bản ghi',
		operations: 'Các thao tác',
		rbacDefault: 'Mặc định truy cập dựa trên bản ghi',
		accessMode: {
			[AccessMode.Forbidden]: 'Cấm',
			[AccessMode.Allow]: 'Cho phép',
			[AccessMode.Manage]: 'Cho phép với ủy quyền',
		},
	},
	// describes Webitel system entities
	objects: {
		team: 'Nhóm | Các nhóm',
		supervisor: 'Giám sát viên | Các giám sát viên',
		auditor: 'Kiểm toán viên | Các kiểm toán viên',
		region: 'Khu vực | Các khu vực',
		communicationType: 'Loại giao tiếp | Các loại giao tiếp',
		interactionType: {
			interactionType: 'Loại tương tác',
			[ChannelType.Call]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Call}`),
			[ChannelType.Chat]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Chat}`),
			[ChannelType.Email]: ({ linked }) =>
				linked(`channel.type.${ChannelType.Email}`),
		},
		interactionStatus: {
			interactionStatus: ({ linked }) => linked('reusable.status'),
			[InteractionStatus.NotEvaluated]: 'Chưa đánh giá',
			[InteractionStatus.Pending]: 'Đang chờ',
			[InteractionStatus.Skipped]: 'Đã bỏ qua',
			[InteractionStatus.Completed]: 'Đã đánh giá',
		},
		interactionHandledBy: {
			interactionHandledBy: 'Xử lý bởi',
			[InteractionHandledBy.Agent]: 'Tổng đài viên',
			[InteractionHandledBy.Bot]: 'Bot',
			[InteractionHandledBy.Ivr]: 'IVR',
		},
		interaction: {
			dueDate: 'Hạn chót',
			ratedAt: 'Thời điểm đánh giá',
			skippedAt: 'Thời điểm bỏ qua',
			skippedBy: 'Người bỏ qua',
			messages: 'Tin nhắn',
			firstResponse: 'Phản hồi đầu tiên',
		},
		grantee: 'Người được cấp quyền | Những người được cấp quyền',
		grantor: 'Người cấp quyền | Những người cấp quyền',
		role: 'Vai trò | Các vai trò',
		user: 'Người dùng | Các người dùng',
		list: 'Danh sách | Các danh sách',
		contact: 'Liên hệ | Các liên hệ',
		case: 'Trường hợp | Các trường hợp',
		calendar: 'Lịch | Các lịch',
		direction: 'Hướng',
		gateway: 'Cổng kết nối | Các cổng kết nối',
		hangupCause: 'Nguyên nhân ngắt máy',
		hasOption: 'Có tùy chọn',
		hasRecording: 'Ghi âm',
		amdResult: 'Kết quả AMD',
		ratedBy: 'Được đánh giá bởi',
		talkDuration: 'Thời lượng đàm thoại',
		totalDuration: 'Tổng thời lượng',
		transcription: 'Bản ghi',
		attachment: 'Tệp đính kèm | Các tệp đính kèm',
		owner: 'Chủ sở hữu | Các chủ sở hữu',
		skill: 'Kỹ năng | Kỹ năng',
		customization: {
			customization: 'Tùy chỉnh | Các tùy chỉnh',
		},
		customLookup: {
			customLookup: 'Tùy chỉnh | Các tùy chỉnh',
		},
		chatGateway: 'Cổng trò chuyện | Các cổng trò chuyện',
		chat: {
			chat: 'Trò chuyện | Các cuộc trò chuyện',
			draftPlaceholder: 'Viết tin nhắn...',
		},
		queue: {
			progressiveCount: 'Số cuộc gọi tiến trình',
			queue: 'Hàng chờ | Hàng chờ',
			queueType: 'Loại hàng đợi | Các loại hàng đợi',
			type: {
				[QueueType.INBOUND_QUEUE]: 'Hàng chờ cuộc gọi vào',
				[QueueType.OFFLINE_QUEUE]: 'Hàng chờ ngoại tuyến',
				[QueueType.OUTBOUND_IVR_QUEUE]: 'Hàng chờ IVR gọi ra',
				[QueueType.PREDICTIVE_DIALER]: 'Quay số dự đoán',
				[QueueType.PROGRESSIVE_DIALER]: 'Quay số tiến bộ',
				[QueueType.PREVIEW_DIALER]: 'Quay số xem trước',
				[QueueType.CHAT_INBOUND_QUEUE]: 'Hàng chờ chat',
				[QueueType.INBOUND_JOB_QUEUE]: 'Hàng chờ tác vụ vào',
				[QueueType.OUTBOUND_JOB_QUEUE]: 'Hàng chờ tác vụ ra',
			},
		},
		agent: {
			agent: 'Tổng đài viên | Tổng đài viên',
			status: {
				[AgentStatus.Online]: 'Trực tuyến',
				[AgentStatus.Pause]: 'Tạm dừng',
				[AgentStatus.Offline]: 'Ngoại tuyến',
				[snakeToCamel(AgentStatus.BreakOut)]: 'Giải lao',
			},
		},
		bucket: 'Thùng chứa',
		joinedAt: 'Tham gia lúc',
		leavingAt: 'Rời lúc',
		offeringAt: 'Đề xuất lúc',
		startedAt: 'Bắt đầu',
		userStatus: {
			userStatus: 'Trạng thái người dùng',
			[UserStatus.Active]: 'Đang hoạt động',
			[UserStatus.Deactivated]: 'Đã vô hiệu hóa',
		},
		triggerJobState: {
			[EngineTriggerJobState.Idle]: 'Nghỉ',
			[EngineTriggerJobState.Active]: 'Hoạt động',
			[EngineTriggerJobState.Done]: 'Hoàn thành',
			[EngineTriggerJobState.Error]: 'Lỗi',
		},
		stopCause: {
			stopCause: 'Nguyên nhân kết thúc',
			abandoned: 'Bỏ qua',
			timeout: 'Hết thời gian',
			cancel: 'Hủy',
			success: 'Thành công',
			failed: 'Thất bại',
			missed: 'Bỏ qua',
			expired: 'Hết hạn',
			canceledByTimeout: 'Đã hủy do hết thời gian chờ',
		},
		memberPriority: 'Ưu tiên',
		attempts: 'Lần thử',
		callReportingResult: {
			result: 'Kết quả',
			abandoned: 'Bỏ qua',
			cancel: 'Hủy',
			success: 'Thành công',
			failed: 'Thất bại',
			missed: 'Bỏ qua',
			timeout: 'Hết thời gian',
			endless: 'Vô hạn',
			transferred: 'Chuyển đổi',
			shutdown: 'Tắt máy',
		},
		flow: {
			name: 'Sơ đồ luồng | Sơ đồ luồng',
			type: {
				[EngineRoutingSchemaType.Chat]: 'Chat',
				[EngineRoutingSchemaType.Voice]: 'Thoại',
				[EngineRoutingSchemaType.Service]: 'Dịch vụ',
				[EngineRoutingSchemaType.Processing]: 'Biểu mẫu',
				[EngineRoutingSchemaType.Default]: 'Không có loại',
			},
		},
		messengers: {
			[ChatGatewayProvider.TELEGRAM_BOT]: 'Bot Telegram',
			[ChatGatewayProvider.TELEGRAM_APP]: 'Ứng dụng Telegram',
			[ChatGatewayProvider.MESSENGER]: 'Meta',
			[ChatGatewayProvider.VIBER]: 'Viber',
			[ChatGatewayProvider.WEBCHAT]: 'Web chat',
			[ChatGatewayProvider.INFOBIP]: 'Infobip',
			[ChatGatewayProvider.CUSTOM]: 'Cổng kết nối chat tùy chỉnh',
			[ChatGatewayProvider.PORTAL]: 'Portal',
		},
		quickReplies: {
			quickReplies: 'Trả lời nhanh | Trả lời nhanh',
			quickRepliesEmpty: 'Chưa có trả lời nhanh nào',
		},
		screenRecordings: 'Ghi hình màn hình | Ghi hình màn hình',
		screenshots: 'Ảnh chụp màn hình | Các ảnh chụp màn hình',
		agentPdfs: {
			pdfs: 'PDF | PDFs',
			status: {
				[WebitelMediaExporterExportStatus.Pending]: 'Đang chờ',
				[WebitelMediaExporterExportStatus.Processing]: 'Đang xử lý',
				[WebitelMediaExporterExportStatus.Done]: 'Xong',
				[WebitelMediaExporterExportStatus.Failed]: 'Lỗi',
			},
		},
		importCSV: 'Nhập CSV',
		CSV: {
			skipHeaders: 'Bỏ qua tiêu đề',
			charSet: 'Bộ ký tự',
			separator: 'Dấu phân cách',
			CSVColumn: 'Cột CSV',
			fieldName: 'Tên trường',
			clearMember: 'Xóa thành viên',
		},
	},
	channel: {
		state: {
			[ChannelState.Waiting]: 'Đang chờ',
			[ChannelState.Distribute]: 'Phân phối',
			[ChannelState.Offering]: 'Đang đề nghị',
			[ChannelState.Answered]: 'Đã trả lời',
			[ChannelState.Active]: 'Đang hoạt động',
			[ChannelState.Bridged]: 'Đã kết nối',
			[ChannelState.Hold]: 'Tạm giữ',
			[ChannelState.Missed]: 'Nhỡ',
			[snakeToCamel(ChannelState.WrapTime)]: 'Thời gian kết thúc',
			[ChannelState.Processing]: 'Đang xử lý',
			[ChannelState.Transfer]: 'Chuyển tiếp',
		},
		type: {
			[ChannelType.Call]: 'Cuộc gọi',
			[ChannelType.Email]: 'Email',
			[ChannelType.Chat]: 'Chat',
			[ChannelType.Job]: 'Tác vụ',
			[ChannelType.OutCall]: 'Cuộc gọi đi',
		},
	},
	calls: {
		direction: {
			[CallDirection.Inbound]: 'Gọi vào',
			[CallDirection.Outbound]: 'Gọi ra',
		},
		connectionQuality: {
			high: 'Chất lượng mạng tuyệt vời',
			medium: 'Chất lượng mạng không ổn định',
			low: 'Chất lượng mạng kém',
		},
	},
	cases: {
		status: 'Trạng thái',
		source: 'Nguồn',
		author: 'Tác giả',
		reporter: 'Người báo cáo',
		impacted: 'Bị ảnh hưởng',
		assignee: 'Người được giao',
		groupPerformers: 'Nhóm',
		reason: 'Lý do | Lý do',
		rating: 'Đánh giá',
		service: 'Dịch vụ | Dịch vụ',
		selectAService: 'Chọn một dịch vụ',
		appliedSLA: 'SLA đã áp dụng',
		appliedCondition: 'Điều kiện đã áp dụng',
		reactionTime: 'Thời gian phản hồi',
		resolutionTime: 'Thời gian giải quyết',
		actualReactionTime: 'Thời gian phản hồi thực tế',
		actualResolutionTime: 'Thời gian giải quyết thực tế',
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
						'Các tùy chỉnh', // dont use linked: objects.customLookup.customLookup, coz "linked" doesnt support pluralization
				},
			},
		},
		[WtApplication.Agent]: {
			name: 'Không gian làm việc của tổng đài viên',
		},
		[WtApplication.Audit]: {
			name: 'Kiểm toán',
			sections: {
				[AuditorSections.Scorecards]: 'Các phiếu chấm điểm',
				[AuditorSections.Interactions]: 'Tương tác',
			},
		},
		[WtApplication.Crm]: {
			name: 'CRM',
			sections: {
				[CrmSections.Contacts]: 'Danh bạ',
				[CrmSections.Cases]: 'Hỗ trợ',
				[CrmSections.Priorities]: 'Mức độ ưu tiên',
				[CrmSections.CloseReasonGroups]: 'Lý do kết thúc',
				[CrmSections.Statuses]: 'Trạng thái',
				[CrmSections.Slas]: 'SLA',
				[CrmSections.ServiceCatalogs]: 'Danh mục dịch vụ',
				[CrmSections.Sources]: 'Nguồn hỗ trợ',
				[CrmSections.ContactGroups]: 'Nhóm liên hệ',
			},
		},
		[WtApplication.History]: {
			name: 'Lịch sử cuộc gọi',
		},
		[WtApplication.Analytics]: {
			name: 'Công cụ trực quan hóa dữ liệu',
		},
		[WtApplication.Supervisor]: {
			name: 'Không gian làm việc của giám sát viên',
			sections: {
				[SupervisorSections.Queues]: 'Hàng chờ',
				[SupervisorSections.Agents]: 'Tổng đài viên',
				[SupervisorSections.ActiveCalls]: 'Cuộc gọi đang diễn ra',
			},
		},
		[WtApplication.Admin]: {
			name: 'Quản trị',
			sections: {
				[AdminSections.Users]: 'Người dùng',
				[AdminSections.License]: 'Giấy phép',
				[AdminSections.Devices]: 'Thiết bị',
				[AdminSections.Flow]: 'Sơ đồ luồng',
				[AdminSections.Dialplan]: 'Kế hoạch gọi',
				[AdminSections.Gateways]: 'Cổng kết nối',
				[AdminSections.Chatplan]: 'Kế hoạch chat',
				[AdminSections.ChatGateways]: 'Cổng kết nối chat',
				[AdminSections.Skills]: 'Kỹ năng tổng đài viên',
				[AdminSections.Buckets]: 'Vùng chứa',
				[AdminSections.Media]: 'Tệp đa phương tiện',
				[AdminSections.ShiftTemplates]: 'Mẫu ca làm việc',
				[AdminSections.Blacklist]: 'Danh sách',
				[AdminSections.Calendars]: 'Lịch',
				[AdminSections.Regions]: 'Địa điểm',
				[AdminSections.Communications]: 'Loại giao tiếp',
				[AdminSections.PauseCause]: 'Lý do tạm dừng',
				[AdminSections.Agents]: 'Tổng đài viên',
				[AdminSections.Teams]: 'Nhóm',
				[AdminSections.Resources]: 'Tài nguyên',
				[AdminSections.ResourceGroups]: 'Nhóm tài nguyên',
				[AdminSections.Queues]: 'Hàng chờ',
				[AdminSections.Storage]: 'Lưu trữ',
				[AdminSections.StoragePolicies]: 'Chính sách lưu trữ',
				[AdminSections.CognitiveProfiles]: 'Hồ sơ nhận thức',
				[AdminSections.EmailProfiles]: 'Hồ sơ email',
				[AdminSections.SingleSignOn]: 'Đăng nhập một lần',
				[AdminSections.ImportCsv]: 'Nhập từ tệp CSV',
				[AdminSections.Triggers]: 'Kích hoạt',
				[AdminSections.Media]: 'Tệp đa phương tiện',
				[AdminSections.Roles]: 'Vai trò',
				[AdminSections.Objects]: 'Đối tượng',
				[AdminSections.Changelogs]: 'Nhật ký thay đổi',
				[AdminSections.Configuration]: 'Cấu hình',
				[AdminSections.GlobalVariables]: 'Biến toàn cục',
				[AdminSections.QuickReplies]: 'Trả lời nhanh',
				[AdminSections.ActivityTypes]: 'Loại hoạt động',
			},
		},
		[WtApplication.Wfm]: {
			name: 'Quản lý nhân lực',
			sections: {
				[WfmSections.Agents]: 'Đại lý',
				[WfmSections.Schedules]: 'Lịch trình',
				[WfmSections.ForecastCalculation]: 'Tính toán dự báo',
				[WfmSections.ShiftTemplates]: 'Mẫu ca làm việc',
				[WfmSections.PauseTemplates]: 'Mẫu tạm dừng',
				[WfmSections.WorkingConditions]: 'Điều kiện làm việc',
			},
		},
		[WtApplication.Meet]: {
			theCameraIsTurnedOff: 'Camera đã được tắt',
			theCallIsOnHold: 'Đang giữ',
		},
	},
	validation: {
		hourRange: 'Giờ phải từ 00 đến 23',
		timerangeEndNotEqualStart:
			'Thời gian kết thúc không được bằng thời gian bắt đầu',
		timerangeStartLessThanEnd: 'Thời gian "Từ" không được muộn hơn "Đến"',
		timerangeNotIntersect:
			'Các khoảng thời gian trong cùng một ngày không được chồng chéo',
		required: 'Trường bắt buộc',
		numeric: 'Phải là số',
		email: 'Phải là email',
		gatewayHostValidator: 'Phải là IPv4 hoặc FQDN',
		sipAccountValidator: 'Phải là tài khoản SIP',
		ipValidator: 'Phải là IPv4',
		macValidator: 'Phải là MAC',
		minValue: ({ named }) => {
			let text = 'Giá trị không được nhỏ hơn';
			if (named('min') != null) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxValue: ({ named }) => {
			let text = 'Giá trị không được lớn hơn';
			if (named('max') != null) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		minLength: ({ named }) => {
			let text = 'Độ dài không được nhỏ hơn';
			if (named('min')) {
				text += ` ${named('min')}`;
			}
			return text;
		},
		maxLength: ({ named }) => {
			let text = 'Độ dài không được lớn hơn';
			if (named('max')) {
				text += ` ${named('max')}`;
			}
			return text;
		},
		sameAs: 'Mật khẩu không đúng',
		requiredArrayValue: 'Mảng không được để trống',
		url: 'Phải là URL',
		websocketValidator: 'Phải là URL WebSocket',
		isRegExpMatched: 'Mật khẩu phải khớp với biểu thức chính quy:',
		regExpValidator: 'Biểu thức chính quy này không hợp lệ',
		domainValidator: 'Tên miền không đúng',
		decimalValidator: 'Độ chính xác thập phân không được quá { count } chữ số',
		latinWithNumber:
			'Mã phải chỉ chứa chữ cái (A-Z, a-z) và số (0-9), và phải bắt đầu bằng chữ cái',
		integer: 'Trường này chỉ được chứa số nguyên',
		nameAlreadyInUse: 'Tên này đã được sử dụng',
		phoneNumberSymbolsValidator:
			"Số chỉ được chứa chữ cái (a-z, A-Z), chữ số (0-9) và các ký tự: +, -, _, ., !, ~, *, ', (, )",
		sipPasswordSymbolsValidator:
			'Mật khẩu không được chứa ký tự đặc biệt và khoảng trắng',
		loginValidator: () => `Nhập tên đăng nhập theo định dạng tên${'@'}miền`,
		metaApiVersion: 'Phải có định dạng vXX.X (ví dụ: v24.0)',
	},
	webitelUI: {
		debugRecorder: {
			chipTitle: 'Đang ghi lại để gỡ lỗi. Nhấp để xem tùy chọn.',
			title: 'Ghi lại để gỡ lỗi',
			recordingOn: 'Đang bật ghi lại.',
			summary: '{count} sự kiện kể từ {since}.',
			download: 'Tải xuống tệp lưu trữ',
			stop: 'Dừng và xóa dữ liệu…',
			confirm:
				'Việc ghi lại sẽ dừng trong mọi ứng dụng Webitel và mọi dữ liệu đã ghi sẽ bị xóa. Không thể hoàn tác thao tác này. Nếu bộ phận hỗ trợ cần tệp lưu trữ, hãy tải xuống trước.',
			confirmDelete: 'Xóa và dừng',
			cancel: 'Hủy',
			preparing: 'Đang chuẩn bị tệp lưu trữ…',
			deleting: 'Đang xóa…',
			failed:
				'Thất bại. Hãy thử lại hoặc dùng webitelDebug trong bảng điều khiển.',
			stopped: 'Đã dừng ghi lại để gỡ lỗi, dữ liệu đã ghi đã bị xóa.',
			signInToDownload:
				'Hãy đăng nhập bằng người dùng đã thực hiện ghi lại để tải xuống tệp lưu trữ.',
			chipTitleArchive:
				'Đã dừng ghi để gỡ lỗi. Nhấn để tải xuống hoặc xóa tệp lưu trữ.',
			ended: 'Đã dừng ghi. Tệp lưu trữ được giữ cho đến khi bạn xóa.',
			deleteData: 'Xóa dữ liệu…',
			confirmArchive:
				'Mọi dữ liệu đã ghi sẽ bị xóa. Không thể hoàn tác. Hãy tải tệp lưu trữ trước nếu bộ phận hỗ trợ cần.',
			delete: 'Xóa',
			deleted: 'Đã xóa dữ liệu đã ghi.',
		},
		searchBar: {
			placeholder: 'Tìm kiếm',
			settingsHint: 'Chế độ tìm kiếm',
			variableSearchHint: 'Định dạng truy vấn: "key=value"',
		},
		timepicker: {
			day: 'Ngày:',
			hour: 'Giờ:',
			min: 'Phút:',
			sec: 'Giây:',
		},
		datetimepicker: {
			lastHour: 'Giờ trước',
			lastDay: 'Ngày trước',
		},
		pagination: {
			sizeText: 'Số dòng mỗi trang:',
			prev: 'Trước',
			next: 'Sau',
		},
		appNavigator: {
			title: 'Các ứng dụng Webitel',
			admin: 'Quản trị',
			agent: 'Tổng đài viên',
			supervisor: 'Giám sát viên',
			audit: 'Kiểm toán',
			history: 'Lịch sử',
			grafana: 'Grafana',
			crm: 'CRM',
			wfm: 'WFM',
		},
		headerActions: {
			account: 'Tài khoản',
			docs: 'Tài liệu',
			settings: 'Cài đặt',
			logout: 'Đăng xuất',
			buildVersion: 'Phiên bản',
		},
		tableActions: {
			filterReset: 'Đặt lại bộ lọc',
			columnSelect: 'Chọn cột',
			refreshTable: 'Làm mới bảng',
			expandFilters: 'Mở rộng bộ lọc',
		},
		tableColumnSelect: {
			title: 'Chọn cột hiển thị',
		},
		statusSelect: {
			online: 'Trực tuyến',
			pause: 'Tạm dừng',
			offline: 'Ngoại tuyến',
			breakOut: 'Giải lao',
		},
		iconAction: {
			hints: {
				[IconAction.DELETE]: ({ linked }) => linked('reusable.delete'),
				[IconAction.EDIT]: ({ linked }) => linked('reusable.edit'),
				[IconAction.ADD]: ({ linked }) => linked('reusable.add'),
				[IconAction.HISTORY]: ({ linked }) => linked('reusable.history'),
				[IconAction.DOWNLOAD]: ({ linked }) => linked('reusable.download'),
				[IconAction.DOWNLOAD_PDF]: 'Tải xuống PDF',
				[IconAction.FILTERS]: ({ linked }) => linked('reusable.filter'),
				[IconAction.COLUMNS]: 'Chọn cột',
				[IconAction.VARIABLES]: 'Chọn cột biến',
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
					return `${linked('reusable.add')} liên hệ`;
				},
				[IconAction.CHAT]: ({ linked }) => linked('objects.chat.chat'),
				[IconAction.SORT]: ({ named }) => {
					const order = named('order');
					if (order === SortSymbols.ASC) return 'Sắp xếp tăng dần';
					if (order === SortSymbols.DESC) return 'Sắp xếp giảm dần';
					return 'Sắp xếp';
				},
				[IconAction.UPLOAD]: ({ linked }) => linked('reusable.upload'),
				[IconAction.LOGOUT]: 'Kết thúc phiên',
			},
		},
		errorPages: {
			goBack: 'Quay lại',
			page403: {
				title: 'Từ chối truy cập',
				text: 'Xin lỗi, bạn không có đủ quyền để xem trang này.',
			},
			page404: {
				title: 'Có vẻ như bạn đã lạc đường',
				text: 'Xin lỗi, chúng tôi không thể tìm thấy trang bạn muốn.',
			},
		},
		copyAction: {
			copy: 'Sao chép',
			copied: 'Đã sao chép vào clipboard!',
		},
		password: {
			hashHint:
				'Nhập giá trị chỉ khi bạn muốn chỉnh sửa nó (hoặc tạo mới). Trường trống sẽ để lại giá trị không đổi',
		},
		auditForm: {
			question: 'Tiêu chí',
			option: 'Tùy chọn | Các tùy chọn',
			score: 'Điểm | Điểm số',
			addQuestion: 'Thêm tiêu chí',
			addGroup: 'Thêm nhóm',
			groupName: 'Tên nhóm',
			dropCriteriaHint: 'Kéo tiêu chí vào đây hoặc nhấn THÊM TIÊU CHÍ.',
			noCriteria: 'Chưa có tiêu chí nào',
			answerType: 'Loại câu trả lời',
			type: {
				options: 'Tùy chọn',
				score: 'Điểm',
				yes: 'Chọn "Có"',
			},
			criticalViolation: 'Vi phạm nghiêm trọng',
			allowNa: {
				label: 'N/A',
				hint: 'Cho phép đánh dấu tiêu chí này là Không áp dụng. Tiêu chí sẽ không được tính vào điểm số và điểm tối đa.',
			},
			clearSelection: 'Xóa lựa chọn',
			validations: {
				noNegativeMaxScore: 'Điểm tối đa phải từ 0 trở lên.',
				noNegativeOptions: 'Ít nhất một tùy chọn phải có điểm từ 0 trở lên.',
			},
			weight: {
				label: 'Trọng số',
				hint: 'Nhân điểm trong tổng. Mặc định là 1: điểm 5 được tính là 5. Với trọng số 2, cùng điểm đó được tính là 10, và điểm tối đa của tiêu chí cũng tăng gấp đôi.',
			},
			requireComment: {
				label: 'Bắt buộc bình luận',
				scoreLabel: 'Bắt buộc bình luận nếu điểm ≤',
				criticalViolationHint:
					'Bắt buộc phải có bình luận đối với vi phạm nghiêm trọng.',
			},
		},
		deleteConfirmationPopup: {
			title: 'Xác nhận xóa',
			askingAlert:
				'Bạn có chắc chắn muốn xóa {subject}? Hành động này không thể hoàn tác.',
			tableAskingAlert:
				'Bạn có chắc chắn muốn\n xóa {count} bản ghi? | Bạn có chắc chắn muốn\n xóa {count} bản ghi?',
			deleteAll: 'TẤT CẢ',
		},
		saveCopy: {
			title: 'Lưu bản sao',
			successNotification: 'Đã lưu bản sao!',
		},
		dummy: {
			text: 'Chưa có bản ghi nào',
		},
		empty: {
			text: {
				empty: 'Chưa có bản ghi nào',
				filters: 'Rất tiếc, không có bản ghi nào phù hợp với tiêu chí của bạn',
			},
		},
		agentStatusSelect: {
			pauseCausePopup: {
				title: 'Chọn lý do tạm dừng',
				min: 'Phút',
				unlimited: 'Không giới hạn',
			},
			statusSelectErrorPopup: {
				title: 'Chú ý',
				message:
					'Đã vượt quá giới hạn số lượng tổng đài viên tạm dừng. Không thể tạm dừng ngay bây giờ.',
			},
			activityTypePopup: {
				title: 'Vui lòng chọn loại hoạt động',
				defaultOption: 'Trực tuyến tiêu chuẩn',
			},
		},
		pdfGeneration: {
			generationStarted: 'Tệp PDF của bạn đang được tạo…',
		},
		saveFailedPopup: {
			title: 'Lưu thất bại',
			label: 'Đã xảy ra lỗi, vui lòng thử lại',
			exportToJson: 'Xuất ra JSON',
		},
		downloadAction: {
			audioRecordings: 'Các bản ghi âm',
			videoRecordings: 'Các bản ghi hình',
			screenRecordings: 'Các bản ghi màn hình',
			transcriptions: 'Các phiên âm',
		},
		filters: {
			datetime: {
				[RelativeDatetimeValue.Today]: 'Hôm nay',
				[RelativeDatetimeValue.ThisWeek]: 'Tuần này',
				[RelativeDatetimeValue.ThisMonth]: 'Tháng này',
				[RelativeDatetimeValue.Custom]: 'Phạm vi ngày tùy chỉnh',
			},
			andMore: 'và {count} nữa',
			addFilter: ({ linked }) => {
				return `${linked('reusable.add')} một ${linked(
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
			action: 'Hoạt động',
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
			rated: 'Đã đánh giá',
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
			showEmptyAmdResult: 'Hiển thị trống',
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
			scorecard: 'Phiếu chấm điểm',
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
				preset: 'Mẫu | Các mẫu',
				overwritePresetTitle: 'Đã tồn tại một mẫu có tên này.',
				overwritePresetText: 'Bạn có muốn thay thế nó không?',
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
			selectedItemsLabel: 'mục đã chọn',
		},
		callVisualization: {
			hold: 'Giữ máy | Giữ máy',
			comment: 'Bình luận | Các bình luận',
			noAudio: 'Không có bản ghi âm cuộc gọi',
			recordingDeleted: 'Rất tiếc, bản ghi âm cuộc gọi đã bị xóa',
			addNote: 'Thêm ghi chú',
			noteText: 'Nội dung ghi chú',
			changeNoteRange: 'Thay đổi khoảng thời gian ghi chú',
			created: 'Đã tạo',
			edited: 'Đã chỉnh sửa',
			editSuccessful: 'Chỉnh sửa thành công',
			errorEditing: 'Lỗi chỉnh sửa',
			noTranscript: 'Không có bản ghi âm',
			transcribingInProgress:
				'Đang chuyển đổi bản ghi. Vui lòng làm mới trang sau một phút.',
		},
		stt: {
			downloadTxt: 'Tải TXT',
			transcribe: 'Chuyển đổi bản ghi',
			transcriptionError: 'Có lỗi khi chuyển đổi bản ghi',
		},
	},
	systemNotifications: {
		download: {
			inProgress: 'Đang tải xuống. Số bản ghi đã tải: {loaded}/{total}.',
			inProgressCount: 'Đang tải xuống. Số bản ghi đã tải: {count}',
			success: 'Tải xuống thành công',
			successWithSkipped: 'Tải xuống hoàn tất. Số tệp bị bỏ qua: {count}.',
		},
		import: {
			inProgress: 'Đang nhập. Số bản ghi đã nhập: {loaded}/{total}.',
			success: 'Nhập thành công',
		},
		success: {
			update: ({ named }) =>
				`${named('entity').toLowerCase()} đã được cập nhật`,
			create: ({ named }) => `${named('entity').toLowerCase()} đã được lưu`,
			delete: ({ named }) => `${named('entity').toLowerCase()} đã bị xóa`,
		},
		warnings: {
			passwordExpirationMessageDays:
				'Mật khẩu của bạn sẽ hết hạn sau { amount } ngày',
			passwordExpirationMessageHours:
				'Mật khẩu của bạn sẽ hết hạn sau ít hơn { amount } giờ',
			licenseExpirationSoonMessage:
				'Giấy phép { license } của bạn sẽ hết hạn trong { amount } ngày',
			licenseExpirationMessage: 'Giấy phép { license } của bạn đã hết hạn',
			tokenExpirationSoonMessage:
				'Mã thông báo “{name}” sẽ hết hạn sau {amount} ngày',
			tokenExpirationLessThanDayMessage:
				'Mã thông báo “{name}” sẽ hết hạn trong chưa đầy 1 ngày',
			tokenExpirationMessage: 'Mã thông báo “{name}” đã hết hạn',
		},
	},
	errorNotifications: {
		downloadFailed: 'Không thể tải dữ liệu. Vui lòng thử lại.',
		importFailed: 'Không thể nhập dữ liệu. Vui lòng thử lại.',
		websocketDisconnect: 'Mất kết nối WebSocket. Vui lòng tải lại trang.',
		chatHistoryApi: 'Đã xảy ra lỗi khi tải lịch sử trò chuyện',
		markChatProcessed: 'Không thể chuyển trò chuyện sang trạng thái "Đã đóng"',
		chunkLoadError:
			'Không thể tải trang. Vui lòng tải lại trang hoặc thử lại sau.',
	},
	connectionQuality: {
		high: 'Chất lượng mạng tuyệt vời.',
		medium: 'Có thể có độ trễ, vui lòng kiểm tra mạng.',
		low: 'Chất lượng mạng kém, vui lòng kiểm tra mạng.',
	},
};
