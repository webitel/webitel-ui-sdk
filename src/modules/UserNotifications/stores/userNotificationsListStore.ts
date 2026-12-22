import { useLocalStorage } from '@vueuse/core';
import { UserNotificationsAPI } from '@webitel/api-services/api';
import type {
	EngineUserNotification,
	EngineUserNotificationType,
} from '@webitel/api-services/gen/models';
import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { UserNotificationsBroadcastMessage } from '../../../enums';
import { BroadcastChannelName } from '../../../enums';

const PAGE_SIZE = 20;

export const useUserNotificationsListStore = defineStore(
	'userNotificationsList',
	() => {
		const unreadCount = ref(0);
		const items = ref<EngineUserNotification[]>([]);
		const page = ref(1);
		const next = ref(false);
		const isLoading = ref(false);
		const search = ref('');
		const isUnreadOnly = useLocalStorage('userNotificationsUnreadOnly', false);
		const markingIds = new Set<string>();
		const broadcastChannel = new BroadcastChannel(
			BroadcastChannelName.UserNotifications,
		);

		const loadUnreadCount = async () => {
			unreadCount.value = await UserNotificationsAPI.getCount({
				read: false,
			});
		};

		const fetchPage = (pageToLoad: number) =>
			UserNotificationsAPI.getList({
				page: pageToLoad,
				size: PAGE_SIZE,
				q: search.value || undefined,
				...(isUnreadOnly.value && {
					read: false,
				}),
			});

		const loadList = async () => {
			isLoading.value = true;
			try {
				const response = await fetchPage(1);
				items.value = response.items;
				next.value = response.next;
				page.value = 1;
			} finally {
				isLoading.value = false;
			}
		};

		const loadNextPage = async () => {
			if (!next.value || isLoading.value) return;
			isLoading.value = true;
			try {
				const response = await fetchPage(page.value + 1);
				items.value = [
					...items.value,
					...response.items,
				];
				next.value = response.next;
				page.value += 1;
			} finally {
				isLoading.value = false;
			}
		};

		const setSearch = (value: string) => {
			search.value = value;
			return loadList();
		};

		const toggleUnreadOnly = () => {
			isUnreadOnly.value = !isUnreadOnly.value;
			return loadList();
		};

		const updateReadState = ({
			ids,
			count,
		}: UserNotificationsBroadcastMessage) => {
			items.value.forEach((item) => {
				if (!ids || ids.includes(String(item.id))) {
					item.readAt = String(Date.now());
				}
			});
			if (isUnreadOnly.value) {
				items.value = items.value.filter(({ readAt }) => !readAt);
			}
			unreadCount.value = count;
		};

		const sendRead = async (ids?: string[]) => {
			const markedCount = await UserNotificationsAPI.markRead(
				ids
					? {
							ids,
						}
					: {
							all: true,
						},
			);
			const notification = {
				ids,
				count: ids ? Math.max(unreadCount.value - markedCount, 0) : 0,
			};
			updateReadState(notification);
			broadcastChannel.postMessage(notification);
		};

		const markRead = async ({ id, readAt }: EngineUserNotification) => {
			if (readAt || !id || markingIds.has(id)) return;
			markingIds.add(id);
			try {
				await sendRead([
					String(id),
				]);
			} finally {
				markingIds.delete(id);
			}
		};

		const markAllRead = async () => {
			if (!search.value) return sendRead();
			const ids = items.value
				.filter(({ readAt }) => !readAt)
				.map(({ id }) => String(id));
			if (ids.length) return sendRead(ids);
		};

		const addIncoming = ({
			id,
			message,
			type,
		}: {
			id?: string;
			message?: string;
			type?: string;
		}) => {
			if (!id) return;
			unreadCount.value += 1;
			if (search.value) return;
			items.value = [
				{
					id,
					message,
					type: type as EngineUserNotificationType,
					createdAt: String(Date.now()),
				},
				...items.value,
			];
		};

		broadcastChannel.addEventListener('message', ({ data }) =>
			updateReadState(data),
		);

		return {
			unreadCount,
			items,
			next,
			isLoading,
			search,
			isUnreadOnly,

			loadUnreadCount,
			loadList,
			loadNextPage,
			setSearch,
			toggleUnreadOnly,
			markRead,
			markAllRead,
			addIncoming,
		};
	},
);
