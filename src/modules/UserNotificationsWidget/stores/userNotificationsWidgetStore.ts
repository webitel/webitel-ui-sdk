import { useLocalStorage } from '@vueuse/core';
import { UserNotificationsAPI } from '@webitel/api-services/api';
import type { EngineUserNotification } from '@webitel/api-services/gen/models';
import { ApiUserWarningId } from '@webitel/api-services/gen/models';
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { BroadcastChannelName } from '../../../enums';
import { isMatchingSearch } from '../scripts/isMatchingSearch';

// same page size as other infinite scroll lists, e.g. useInfiniteScroll in Workspace
const PAGE_SIZE = 20;

const SYSTEM_WARNING_IDS = [
	ApiUserWarningId.PasswordExpiresSoon,
	ApiUserWarningId.LicenseExpiresSoon,
	ApiUserWarningId.TokenExpiresSoon,
];

interface UserNotificationsBroadcastMessage {
	ids?: string[];
	count: number;
}

export const useUserNotificationsWidgetStore = defineStore(
	'userNotifications/widget',
	() => {
		const unreadCount = ref(0);
		const items = ref<EngineUserNotification[]>([]);
		const next = ref(false);
		const isLoading = ref(false);
		const search = ref('');
		const isUnreadOnly = useLocalStorage(
			'userNotifications/widget/unreadOnly',
			false,
		);
		const markingIds = new Set<string>();
		let loadAbortController = new AbortController();
		let loadedCount = 0;
		const broadcastChannel = new BroadcastChannel(
			BroadcastChannelName.UserNotifications,
		);

		const loadUnreadCount = async () => {
			unreadCount.value = await UserNotificationsAPI.getCount({
				read: false,
			});
		};

		const fetchPage = async (pageToLoad: number) => {
			const response = await UserNotificationsAPI.getList({
				page: pageToLoad,
				size: PAGE_SIZE,
				...(search.value && {
					// search by substring: the trailing * is added by starToSearch in api-services
					q: `*${search.value}`,
					warningId: SYSTEM_WARNING_IDS,
				}),
				...(isUnreadOnly.value && {
					read: false,
				}),
			});
			return {
				items: response.items.filter(
					(item: EngineUserNotification) =>
						!search.value || isMatchingSearch(item, search.value),
				),
				next: response.next,
			};
		};

		const loadList = async () => {
			loadAbortController.abort();
			loadAbortController = new AbortController();
			const { signal } = loadAbortController;
			isLoading.value = true;
			try {
				const response = await fetchPage(1);
				if (signal.aborted) return;
				items.value = response.items;
				next.value = response.next;
				loadedCount = PAGE_SIZE;
			} finally {
				if (!signal.aborted) isLoading.value = false;
			}
			if (!items.value.length) await loadNextPage();
		};

		const loadNextPage = async () => {
			if (!next.value || isLoading.value) return;
			const { signal } = loadAbortController;
			const shownCount = items.value.length;
			const pageToLoad = Math.floor(loadedCount / PAGE_SIZE) + 1;
			isLoading.value = true;
			try {
				const response = await fetchPage(pageToLoad);
				if (signal.aborted) return;
				const loadedIds = items.value.map(({ id }) => id);
				items.value = [
					...items.value,
					...response.items.filter(
						({ id }: EngineUserNotification) => !loadedIds.includes(id),
					),
				];
				next.value = response.next;
				loadedCount = pageToLoad * PAGE_SIZE;
			} finally {
				if (!signal.aborted) isLoading.value = false;
			}
			if (items.value.length === shownCount) await loadNextPage();
		};

		const setSearch = (value: string) => {
			search.value = value.trim();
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
				if (!item.readAt && (!ids || ids.includes(String(item.id)))) {
					item.readAt = String(Date.now());
				}
			});
			if (isUnreadOnly.value) {
				const unreadItems = items.value.filter(({ readAt }) => !readAt);
				loadedCount -= items.value.length - unreadItems.length;
				items.value = unreadItems;
			}
			unreadCount.value = count;
		};

		const sendRead = async (ids?: string[]) => {
			const markedCount = await UserNotificationsAPI.markRead(
				ids
					? {
							id: ids,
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

		const addIncoming = (event: {
			id?: string;
			message?: string;
			type?: string;
		}) => {
			if (!event.id) return;
			unreadCount.value += 1;
			if (search.value) return;
			items.value = [
				{
					...event,
					createdAt: String(Date.now()),
				} as EngineUserNotification,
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
