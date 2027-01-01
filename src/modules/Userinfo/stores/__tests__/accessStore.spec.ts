import { createPinia, type StoreDefinition, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp, h } from 'vue';
import { createRouter, createWebHistory, type Router } from 'vue-router';

import { AdminSections, WtApplication, WtObject } from '../../../../enums';
import { createUserAccessStore } from '../accessStore';

describe('AccessStore', () => {
	let router: Router;
	let useAccessStore: StoreDefinition;

	beforeEach(async () => {
		router = createRouter({
			history: createWebHistory(),
			routes: [
				{
					path: '/',
					name: 'home',
					component: () => h('div', 'home'),
				},
				{
					path: '/users',
					name: 'users',
					component: () => h('div', 'users'),
					meta: {
						WtApplication: WtApplication.Admin,
						WtObject: WtObject.User,
						UiSection: AdminSections.Users,
					},
				},
			],
		});

		const pinia = createPinia();
		const app = createApp({});
		app.use(router);
		app.use(pinia);
		setActivePinia(pinia);
		useAccessStore = createUserAccessStore();
	});

	it('restricts route if no access', async () => {
		const { initialize, routeAccessGuard } = useAccessStore();
		router.beforeEach(routeAccessGuard);

		initialize({
			permissions: [],
			scope: [],
			access: {},
			license: [],
		});

		await router.push({
			name: 'users',
		});

		/* because guard should not allow to navigate
    there since we pass empty permissions */
		expect(router.currentRoute.value.name).not.toBe('users');
	});

	it('allows route access if has scope permission, app visibility and section visibility', async () => {
		const { initialize, routeAccessGuard } = useAccessStore();
		router.beforeEach(routeAccessGuard);

		initialize({
			permissions: [],
			scope: [
				{
					class: 'users',
					access: 'r',
				},
			],
			access: {
				[WtApplication.Admin]: {
					_enabled: true,
					[AdminSections.Users]: {
						_enabled: true,
					},
				},
			},
			license: [],
		});

		await router.push({
			name: 'users',
		});
		expect(router.currentRoute.value.name).toBe('users');
	});

	it('restricts route access if has scope permission, app visibility, but no section visibility', async () => {
		const { initialize, routeAccessGuard } = useAccessStore();
		router.beforeEach(routeAccessGuard);

		initialize({
			permissions: [],
			scope: [
				{
					class: 'users',
					access: 'r',
				},
			],
			access: {
				[WtApplication.Admin]: {
					_enabled: true,
					[AdminSections.Users]: {
						_enabled: false,
					},
				},
			},
			license: [],
		});

		await router.push({
			name: 'users',
		});
		expect(router.currentRoute.value.name).not.toBe('users');
	});

	it('restricts route access if has scope permission, section visibility but no app visibility', async () => {
		const { initialize, routeAccessGuard } = useAccessStore();
		router.beforeEach(routeAccessGuard);

		initialize({
			permissions: [],
			scope: [
				{
					class: 'users',
					access: 'r',
				},
			],
			access: {
				[WtApplication.Admin]: {
					_enabled: false,
					[AdminSections.Users]: {
						_enabled: true,
					},
				},
			},
			license: [],
		});

		await router.push({
			name: 'users',
		});
		expect(router.currentRoute.value.name).not.toBe('users');
	});

	it.each([
		[
			'hides',
			[],
			false,
		],
		[
			'shows',
			[
				{
					class: 'users',
					access: 'r',
				},
			],
			true,
		],
	])('%s a section by read access when there is no visibility data', (_, scope, expected) => {
		const { initialize, hasSectionVisibility, hasReadAccess } =
			useAccessStore();

		initialize({
			permissions: [],
			scope,
			access: null,
			license: [],
		});

		expect(hasReadAccess(WtObject.User)).toBe(expected);
		expect(
			hasSectionVisibility({
				section: AdminSections.Users,
				object: WtObject.User,
				app: WtApplication.Admin,
			}),
		).toBe(expected);
	});
});
