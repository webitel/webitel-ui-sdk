import { useLocalStorage } from '@vueuse/core';
import { UserNotificationsAPI } from '@webitel/api-services/api';
import type {
	EngineUserNotification,
	EngineUserNotificationType,
} from '@webitel/api-services/gen/models';
import { defineStore } from 'pinia';
import { ref } from 'vue';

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

		const markRead = async (item: EngineUserNotification) => {
			if (item.readAt || !item.id || markingIds.has(item.id)) return;
			markingIds.add(item.id);
			try {
				await UserNotificationsAPI.markRead({
					ids: [
						item.id,
					],
				});
				item.readAt = String(Date.now());
				if (isUnreadOnly.value) {
					items.value = items.value.filter(({ readAt }) => !readAt);
				}
				unreadCount.value = Math.max(unreadCount.value - 1, 0);
			} finally {
				markingIds.delete(item.id);
			}
		};

		const markAllRead = async () => {
			const unreadItems = items.value.filter((item) => !item.readAt);
			if (search.value && !unreadItems.length) return;
			const markedCount = await UserNotificationsAPI.markRead(
				search.value
					? {
							ids: unreadItems.map(({ id }) => String(id)),
						}
					: {
							all: true,
						},
			);
			const readAt = String(Date.now());
			unreadItems.forEach((item) => {
				item.readAt = readAt;
			});
			if (isUnreadOnly.value) {
				items.value = items.value.filter(({ readAt }) => !readAt);
			}
			unreadCount.value = Math.max(unreadCount.value - markedCount, 0);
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
