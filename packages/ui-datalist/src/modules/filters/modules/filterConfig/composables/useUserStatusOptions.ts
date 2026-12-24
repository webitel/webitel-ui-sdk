import { UserStatus } from '@webitel/api-services/enums';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

// [Claude] options of the "User status" filter; api-services maps the value to the backend params
export function useUserStatusOptions() {
	const { t } = useI18n();

	const options = computed(() =>
		Object.values(UserStatus).map((value) => ({
			value,
			label: t(`objects.userStatus.${value}`),
		})),
	);

	return {
		options,
	};
}
