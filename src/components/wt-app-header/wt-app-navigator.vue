<template>
	<div
		v-clickaway="close"
		class="wt-app-navigator"
	>
		<wt-icon-btn
			v-tooltip.left="$t('webitelUI.appNavigator.title')"
			:class="{ active: isOpened }"
			class="wt-app-navigator__btn"
			icon="app-navigator"
			@click="isOpened = !isOpened"
		/>

		<transition name="fade">
			<nav
				v-show="isOpened"
				class="wt-app-navigator__nav-wrappe wt-scrollbar"
			>
				<h3 class="wt-app-navigator__nav-title typo-subtitle-1">
					{{ $t('webitelUI.appNavigator.title') }}
				</h3>
				<ul class="wt-app-navigator__nav">
					<li
						v-for="app of formattedApps"
						:key="app.name"
						:class="{ active: app.currentApp }"
						class="wt-app-navigator__card"
					>
						<a
							:href="app.href"
							:title="$t(`webitelUI.appNavigator.${app.name}`)"
							class="wt-app-navigator__card__link"
						>
							<img
								:alt="`${app.name}-pic`"
								:src="app.img"
								class="wt-app-navigator__card__img"
							/>
							<p class="wt-app-navigator__card__title typo-overline">
								{{ $t(`webitelUI.appNavigator.${app.name}`) }}
							</p>
						</a>
					</li>
				</ul>
			</nav>
		</transition>
	</div>
</template>

<script setup>
import vTooltip from 'primevue/tooltip';
import { computed, ref } from 'vue';
import vClickaway from '../../directives/clickaway/clickaway.js';
import { WtApplication } from '../../enums';
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';
import AdminDark from './assets/admin-dark.svg';
import AdminLight from './assets/admin-light.svg';
import AgentDark from './assets/agent-dark.svg';
import AgentLight from './assets/agent-light.svg';
import AnalyticsDark from './assets/analytics-dark.svg';
import AnalyticsLight from './assets/analytics-light.svg';
import AuditDark from './assets/audit-dark.svg';
import AuditLight from './assets/audit-light.svg';
import CrmDark from './assets/crm-dark.svg';
import CrmLight from './assets/crm-light.svg';
import HistoryDark from './assets/history-dark.svg';
import HistoryLight from './assets/history-light.svg';
import SupervisorDark from './assets/supervisor-dark.svg';
import SupervisorLight from './assets/supervisor-light.svg';
import WfmDark from './assets/wfm-dark.svg';
import WfmLight from './assets/wfm-light.svg';

const pics = {
	[WtApplication.Admin]: {
		dark: AdminDark,
		light: AdminLight,
	},
	[WtApplication.Agent]: {
		dark: AgentDark,
		light: AgentLight,
	},
	[WtApplication.Analytics]: {
		dark: AnalyticsDark,
		light: AnalyticsLight,
	},
	[WtApplication.Crm]: {
		dark: CrmDark,
		light: CrmLight,
	},
	[WtApplication.History]: {
		dark: HistoryDark,
		light: HistoryLight,
	},
	[WtApplication.Audit]: {
		dark: AuditDark,
		light: AuditLight,
	},
	[WtApplication.Supervisor]: {
		dark: SupervisorDark,
		light: SupervisorLight,
	},
	[WtApplication.Wfm]: {
		dark: WfmDark,
		light: WfmLight,
	},
};

const props = defineProps({
	/**
	 * Currently opened app
	 * @type {String}
	 */
	currentApp: {
		type: String,
	},
	/**
	 * Available apps with its links
	 * @type {Array}
	 * @default []
	 */
	apps: {
		type: Array,
		default: () => [],
	},
	darkMode: {
		type: Boolean,
		default: false,
	},
});

const isOpened = ref(false);

const order = [
	WtApplication.Agent,
	WtApplication.Supervisor,
	WtApplication.History,
	WtApplication.Admin,
	WtApplication.Audit,
	WtApplication.Crm,
	WtApplication.Analytics,
	WtApplication.Wfm,
];

const formattedApps = computed(() =>
	props.apps
		.reduce((apps, app) => {
			// [Claude] skip apps this version has no card for, instead of crashing the header
			if (!pics[app.name]) return apps;
			apps.push({
				...app,
				img: props.darkMode ? pics[app.name].dark : pics[app.name].light,
				currentApp: props.currentApp === app.name,
			});
			return apps;
		}, [])
		.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name)),
);

function close() {
	isOpened.value = false;
}
</script>

<style scoped>
.wt-app-navigator {
	display: flex;
	position: relative;
	align-items: center;
	z-index: var(--wt-app-header-content-z-index);
}

.wt-app-navigator__nav-wrappe {
	position: absolute;
	top: 100%;
	right: 0;
	transition: var(--transition);
	margin-top: var(--wt-app-header-content-panel-margin);
	box-shadow: var(--elevation-10);
	border-radius: var(--border-radius);
	background: var(--wt-app-header-content-bg-color);
	padding: var(--wt-app-header-content-gap);
	max-height: var(--wt-app-navigator-max-height);
	overflow: auto;
}

.wt-app-navigator__nav-title {
	margin-bottom: var(--wt-app-header-content-gap);
	text-align: center;
	text-transform: uppercase;
}

.wt-app-navigator__nav {
	display: grid;
	grid-template-columns: 1fr 1fr;
	grid-gap: var(--wt-app-navigator-item-gap);
}

.wt-app-navigator__card {
	transition: var(--transition);
	box-sizing: border-box;
	border: var(--wt-app-navigator-item-border);
	border-color: var(--wt-app-navigator-item-border-color);
	border-radius: var(--border-radius);
	width: var(--wt-app-navigator-item-width);
	height: var(--wt-app-navigator-item-height);
}

.wt-app-navigator__card.active,
.wt-app-navigator__card:hover {
	border-color: var(--wt-app-navigator-item-border-color--hover);
}

.wt-app-navigator__card__link {
	display: inline-flex;
	flex-direction: column;
	justify-content: space-between;
	cursor: pointer;
	box-sizing: border-box;
	padding: var(--wt-app-navigator-item-padding);
	width: 100%;
	height: 100%;
}

.wt-app-navigator__card__img {
	margin: auto;
	width: var(--wt-app-navigator-item-pic-size);
	height: var(--wt-app-navigator-item-pic-size);
}

.wt-app-navigator__card__title {
	color: var(--text-main-color);
	text-align: center;
}
</style>
