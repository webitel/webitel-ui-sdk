import { AccessRuleName } from '../../../enums/AccessRuleName/AccessRuleName';
import {
	getDefaultGetListResponse,
	getDefaultGetParams,
	getDefaultInstance,
} from '../../defaults';
import {
	applyTransform,
	camelToSnake,
	generateUrl,
	merge,
	mergeEach,
	notify,
	sanitize,
	snakeToCamel,
	starToSearch,
} from '../../transformers';
import { encodePathParam } from '../../url/requestUrl';
import type { ApiId, ApiParams, PatchItemParams } from './types';

const permissionsUrl = 'acl';

export const handlePermissionsList = (items: ApiParams[]) => {
	return items.map((item) => ({
		...item,
		access: {
			x: {
				id: ((item.granted ?? '').match(/x/g) || []).length + 1,
				rule: 'x'.repeat(((item.granted ?? '').match(/x/g) || []).length),
			},
			r: {
				id: ((item.granted ?? '').match(/r/g) || []).length + 1,
				rule: 'r'.repeat(((item.granted ?? '').match(/r/g) || []).length),
			},
			w: {
				id: ((item.granted ?? '').match(/w/g) || []).length + 1,
				rule: 'w'.repeat(((item.granted ?? '').match(/w/g) || []).length),
			},
			d: {
				id: ((item.granted ?? '').match(/d/g) || []).length + 1,
				rule: 'd'.repeat(((item.granted ?? '').match(/d/g) || []).length),
			},
		},
	}));
};

const ruleFields: string[] = Object.values(AccessRuleName).filter(
	(rule) => rule !== AccessRuleName.X,
);

/**
 * [Claude] table stores always ask for `id`, but an acl row has no such attribute
 * and the endpoint answers `400 app.search.fields.invalid` — a row is addressed
 * by its grantee.
 * The rule columns are keyed by their letter (`r`, `w`, `d`), so each sorts on
 * its own, but the endpoint has no such attributes in `fields`: it returns the
 * three rules merged into one `granted` string, asked for once.
 */
export const toAclFields = (params: ApiParams) => ({
	...params,
	fields: params.fields && [
		...new Set(
			(params.fields as string[])
				.filter((field) => field !== 'id')
				.map((field) => (ruleFields.includes(field) ? 'granted' : field)),
		),
	],
});

export const generatePermissionsApi = (baseUrl: string) => {
	const instance = getDefaultInstance();

	const getList = async ({
		parentId,
		...params
	}: {
		parentId: ApiId;
	} & ApiParams) => {
		const fieldsToSend = [
			'page',
			'size',
			'q',
			'sort',
			'fields',
			'id',
		];

		const defaultObject = {
			user: false,
		};

		const url = applyTransform(params, [
			merge(getDefaultGetParams()),
			starToSearch('search'),
			(params) => ({
				...params,
				q: params.search,
			}),
			toAclFields,
			sanitize(fieldsToSend),
			camelToSnake(),
			generateUrl(`${baseUrl}/${encodePathParam(parentId)}/${permissionsUrl}`),
		]);
		try {
			const response = await instance.get(url);
			const { items, next } = applyTransform(response.data, [
				snakeToCamel(),
				merge(getDefaultGetListResponse()),
			]);
			return {
				items: applyTransform(items, [
					mergeEach(defaultObject),
					handlePermissionsList,
				]),
				next,
			};
		} catch (err) {
			throw applyTransform(err, [
				notify,
			]);
		}
	};

	const patch = async ({ changes, id }: PatchItemParams) => {
		const body = applyTransform(changes, [
			camelToSnake(),
		]);
		const url = `${baseUrl}/${encodePathParam(id)}/${permissionsUrl}`;
		try {
			const response = await instance.patch(url, body);
			return applyTransform(response.data, [
				snakeToCamel(),
			]);
		} catch (err) {
			throw applyTransform(err, [
				notify,
			]);
		}
	};

	return {
		getPermissionsList: getList,
		patchPermissions: patch,
	};
};
