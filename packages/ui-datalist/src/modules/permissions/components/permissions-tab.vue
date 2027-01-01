<template>
  <permissions-tab-content v-bind="tabContentProps">
    <template #pagination>
      <wt-pagination
        :next="next"
        :prev="page > 1"
        :size="size"
        debounce
        @change="updateSize"
        @next="updatePage(page + 1)"
        @prev="updatePage(page - 1)"
      />
    </template>
  </permissions-tab-content>
</template>

<script setup lang="ts">
import type { Id } from '@webitel/api-services/api/types';
import { storeToRefs } from 'pinia';
import { computed, onUnmounted } from 'vue';
import type { PermissionsPiniaStore } from '../stores/createPermissionsStore';
import {
	DEFAULT_PERMISSIONS_USER_ACCESS,
	type PermissionsUserAccess,
} from '../types/PermissionsUserAccess';
import PermissionsTabContent from './_internal/permissions-tab-content.vue';

const props = withDefaults(
	defineProps<{
		store: () => PermissionsPiniaStore;
		access: PermissionsUserAccess;
		parentId?: Id;
	}>(),
	{
		access: () => DEFAULT_PERMISSIONS_USER_ACCESS,
	},
);

const permissionsStore = props.store();

const { dataList, isLoading, headers, page, size, next, error } =
	storeToRefs(permissionsStore);

const {
	initialize,
	loadDataList,
	updatePage,
	updateSize,
	updateSort,
	changeAccessMode,
	addRolePermissions,
	removeRolePermissions,
	$reset,
} = permissionsStore;

initialize({
	parentId: props.parentId,
});

onUnmounted(() => {
	$reset();
});

const existingGranteeIds = computed(() =>
	dataList.value.map(
		(item: {
			grantee: {
				id: string;
			};
		}) => item.grantee.id,
	),
);

const tabContentProps = computed(() => ({
	dataList: dataList.value,
	isLoading: isLoading.value,
	headers: headers.value,
	error: error.value,
	refresh: loadDataList,
	sort: updateSort,
	changeAccessMode,
	existingGranteeIds: existingGranteeIds.value,
	addRolePermissions,
	removeRolePermissions,
	access: props.access,
}));
</script>
