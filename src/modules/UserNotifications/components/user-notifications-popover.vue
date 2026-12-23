<template>
  <wt-popover
    class="user-notifications-popover"
    :pt="{ root: { class: 'user-notifications-popover__overlay' } }"
  >
    <template #activator="{ toggle }">
      <div
        class="user-notifications-popover__bell"
        @click="openPopover($event, toggle)"
      >
        <wt-icon-btn icon="bell" />
        <wt-badge-new
          v-if="unreadCount"
          :value="badge"
          severity="error"
          class="user-notifications-popover__badge user-notifications-popover__bell-badge"
        />
      </div>
    </template>

    <div
      class="user-notifications-popover__content"
      @click="menuKey++"
    >
      <header class="user-notifications-popover__header">
        <h3 class="typo-body-1-bold">{{ $t('vocabulary.notification', 2) }}</h3>
        <wt-badge-new
          v-if="unreadCount"
          :value="unreadCount"
          severity="info"
          class="user-notifications-popover__badge user-notifications-popover__counter"
        />
        <div class="user-notifications-popover__actions">
          <wt-icon-btn
            icon="chat-badged"
            :color="isUnreadOnly ? IconColor.ACTIVE : IconColor.DEFAULT"
            :size="ComponentSize.SM"
            @click="toggleUnreadOnly"
          />
          <wt-context-menu
            :key="menuKey"
            :options="menuOptions"
            :pt="{ root: { class: 'p-popover' } }"
            @click="markAllRead"
          >
            <template #activator="{ toggle }">
              <wt-icon-btn
                icon="options"
                :size="ComponentSize.SM"
                @click.stop="toggle"
              />
            </template>
          </wt-context-menu>
        </div>
      </header>

      <wt-search-bar
        :value="searchValue"
        full-width
        @input="searchValue = $event"
        @search="setSearch"
      />

      <wt-loader v-if="isLoading && !items.length" />
      <wt-empty
        v-else-if="!items.length"
        :image="darkMode ? EmptyImageDark : EmptyImageLight"
        :size="ComponentSize.SM"
        :title="emptyState.title"
        :text="emptyState.text"
      />
      <ul
        v-else
        class="user-notifications-popover__list wt-scrollbar"
      >
        <li
          v-for="notification of items"
          :key="notification.id"
        >
          <user-notification-item
            :notification="notification"
            @click="markRead(notification)"
          />
        </li>
        <wt-intersection-observer
          :can-load-more="next"
          :loading="isLoading"
          @next="loadNextPage"
        />
      </ul>
    </div>
  </wt-popover>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed, inject, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ComponentSize, IconColor } from '../../../enums';
import EmptyImageDark from '../../TableComponentModule/_internals/assets/empty-filters-dark.svg';
import EmptyImageLight from '../../TableComponentModule/_internals/assets/empty-filters-light.svg';
import { useUserNotificationsListStore } from '../stores/userNotificationsListStore';
import UserNotificationItem from './_internals/user-notification-item.vue';

const { t } = useI18n();
const darkMode = inject('darkMode');

const userNotificationsListStore = useUserNotificationsListStore();
const { unreadCount, items, next, isLoading, search, isUnreadOnly } =
	storeToRefs(userNotificationsListStore);
const {
	loadUnreadCount,
	loadList,
	loadNextPage,
	setSearch,
	toggleUnreadOnly,
	markRead,
	markAllRead,
} = userNotificationsListStore;

const searchValue = ref(search.value);
const menuKey = ref(0);

const badge = computed(() =>
	unreadCount.value > 10 ? '10+' : unreadCount.value,
);

const menuOptions = computed(() => [
	{
		text: t('webitelUI.userNotificationsList.markAllAsRead'),
		disabled: search.value
			? !items.value.some(({ readAt }) => !readAt)
			: !unreadCount.value,
	},
]);

const emptyState = computed(() => {
	const key = search.value || isUnreadOnly.value ? 'emptySearch' : 'empty';
	return {
		title: t(`webitelUI.userNotificationsList.${key}Title`),
		text: t(`webitelUI.userNotificationsList.${key}Text`),
	};
});

const openPopover = (event: Event, toggle: (event: Event) => void) => {
	loadUnreadCount();
	loadList();
	toggle(event);
};

onMounted(loadUnreadCount);
</script>

<style>
.p-popover.user-notifications-popover__overlay {
  animation: none;
}
</style>

<style scoped>
.user-notifications-popover__bell {
  position: relative;
  display: flex;
  margin: 0 calc(var(--spacing-2xs) * -1);
  padding: 0 var(--spacing-2xs);
  cursor: pointer;
}

.user-notifications-popover__bell-badge {
  position: absolute;
  top: calc(-1 * var(--spacing-2xs));
  left: 50%;
}

.user-notifications-popover__badge {
  width: auto;
  min-width: 16px;
  padding: 0 var(--spacing-2xs);
  border-radius: var(--border-radius--pill);
}

.user-notifications-popover__content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  width: 304px;
  max-height: calc(100vh - 2 * var(--spacing-2xl));
}

.user-notifications-popover__content .wt-empty {
  width: 100%;
  min-width: 0;
}

.user-notifications-popover__header {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.user-notifications-popover__counter {
  font-weight: 700;
}

.user-notifications-popover__actions {
  display: flex;
  gap: var(--spacing-md);
  margin-left: auto;
  padding: var(--spacing-xs);
}

.user-notifications-popover__list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  overflow-y: auto;
}
</style>
