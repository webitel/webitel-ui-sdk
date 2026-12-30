import type { ChatsV2Locale } from './en';

export default {
	composer: {
		placeholder: 'Nhập tin nhắn...',
		attach: 'Đính kèm tệp',
		emoji: 'Biểu tượng cảm xúc',
		send: 'Gửi',
	},
	attach: {
		photoVideo: 'Ảnh/video',
		selected: 'Tệp đã chọn ({count})',
		captionPlaceholder: 'Thêm chú thích',
		mediaCaptionPlaceholder: 'Chú thích (không bắt buộc)',
	},
	history: {
		today: 'Hôm nay',
		yesterday: 'Hôm qua',
		newMessages: 'Tin nhắn mới',
		waitingForOperator: 'Đang chờ nhân viên tiếp nhận…',
		deletedMessage: 'Tin nhắn đã bị xóa',
		unsupportedMessage: 'Loại tin nhắn không được hỗ trợ',
		download: 'Tải xuống',
		openImage: 'Mở hình ảnh',
		edited: 'đã chỉnh sửa',
		failure: {
			file_too_large: 'Tệp vượt quá giới hạn của kênh',
			file_unavailable: 'Tệp không khả dụng',
			unsupported_media: 'Định dạng tệp không được hỗ trợ',
			recipient_unavailable: 'Không thể liên lạc với người nhận',
			channel_unavailable: 'Kênh không khả dụng, vui lòng thử lại sau',
			send_failed: 'Chưa gửi | {count} tệp chưa gửi',
		},
		fileSendError: 'Lỗi gửi tệp',
		fileSendErrorRetry: 'Lỗi gửi tệp. Vui lòng thử lại',
		retry: 'Thử lại',
	},
	systemNotice: {
		started: 'Cuộc trò chuyện được bắt đầu bởi {actor}',
		joined: '{actor} đã tham gia cuộc trò chuyện',
		accepted: '{actor} đã tiếp nhận cuộc trò chuyện',
		transferred: '{actor} đã chuyển cuộc trò chuyện',
		left: '{actor} đã rời cuộc trò chuyện',
		ended: 'Cuộc trò chuyện được kết thúc bởi {actor}',
		unknown: 'Sự kiện hệ thống',
		system: 'hệ thống',
	},
} satisfies ChatsV2Locale;
