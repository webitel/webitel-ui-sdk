<template>
  <wt-popover
    class="user-notifications-widget"
    :pt="{ root: { class: 'user-notifications-widget__overlay' } }"
  >
    <template #activator="{ toggle }">
      <div
        class="user-notifications-widget__bell"
        @click="openPopover($event, toggle)"
      >
        <wt-icon-btn icon="bell" />
        <wt-badge-new
          v-if="unreadCount"
          :value="badge"
          severity="error"
          class="user-notifications-widget__badge user-notifications-widget__bell-badge"
        />
      </div>
    </template>

    <div
      class="user-notifications-widget__content"
      @click="menuKey++"
    >
      <header class="user-notifications-widget__header">
        <h3 class="typo-body-1-bold">{{ $t('vocabulary.notification', 2) }}</h3>
        <wt-badge-new
          v-if="unreadCount"
          :value="unreadCount"
          severity="info"
          class="user-notifications-widget__badge user-notifications-widget__counter"
        />
        <div class="user-notifications-widget__actions">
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
        class="user-notifications-widget__list wt-scrollbar"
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
import { useUserNotificationsWidgetStore } from '../stores/userNotificationsWidgetStore';
import UserNotificationItem from './_internals/user-notification-item.vue';
import '../css/_variables.css';

const { t } = useI18n();
const darkMode = inject('darkMode');

const userNotificationsWidgetStore = useUserNotificationsWidgetStore();
const { unreadCount, items, next, isLoading, search, isUnreadOnly } =
	storeToRefs(userNotificationsWidgetStore);
const {
	loadUnreadCount,
	loadList,
	loadNextPage,
	setSearch,
	toggleUnreadOnly,
	markRead,
	markAllRead,
} = userNotificationsWidgetStore;

const searchValue = ref(search.value);
const menuKey = ref(0);

const badge = computed(() =>
	unreadCount.value > 10 ? '10+' : unreadCount.value,
);

const menuOptions = computed(() => [
	{
		text: t('webitelUI.userNotificationsWidget.markAllAsRead'),
		disabled: search.value
			? !items.value.some(({ readAt }) => !readAt)
			: !unreadCount.value,
	},
]);

const emptyState = computed(() => {
	const key = search.value || isUnreadOnly.value ? 'emptySearch' : 'empty';
	return {
		title: t(`webitelUI.userNotificationsWidget.${key}Title`),
		text: t(`webitelUI.userNotificationsWidget.${key}Text`),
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
.p-popover.user-notifications-widget__overlay {
  animation: none;
}
</style>

<style scoped>
.user-notifications-widget__bell {
  position: relative;
  display: flex;
  margin: 0 calc(var(--spacing-2xs) * -1);
  padding: 0 var(--spacing-2xs);
  cursor: pointer;
}

.user-notifications-widget__bell-badge {
  position: absolute;
  top: calc(-1 * var(--spacing-2xs));
  left: 50%;
}

.user-notifications-widget__badge {
  width: auto;
  min-width: 16px;
  padding: 0 var(--spacing-2xs);
  border-radius: var(--border-radius--pill);
}

.user-notifications-widget__content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  width: 304px;
  max-height: calc(100vh - 2 * var(--spacing-2xl));
}

.user-notifications-widget__content .wt-empty {
  width: 100%;
  min-width: 0;
}

.user-notifications-widget__header {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.user-notifications-widget__counter {
  font-weight: 700;
}

.user-notifications-widget__actions {
  display: flex;
  gap: var(--spacing-md);
  margin-left: auto;
  padding: var(--spacing-xs);
}

.user-notifications-widget__list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  overflow-y: auto;
}
</style>
