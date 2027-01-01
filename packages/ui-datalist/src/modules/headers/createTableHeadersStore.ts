import type { WtTableSortOrder } from '@webitel/ui-sdk/components/wt-table/types/WtTable';
import { sortToQueryAdapter } from '@webitel/ui-sdk/scripts';
import { SortSymbols } from '@webitel/ui-sdk/scripts/sortQueryAdapters';
import { computed, nextTick, ref, unref } from 'vue';

import { createDatalistStore } from '../_shared/createDatalistStore';
import {
	type PersistedStorageController,
	PersistedStorageType,
} from '../persist/PersistedStorage.types';
import { usePersistedStorage } from '../persist/usePersistedStorage';
import type { Identifiable } from '../types/createDatalistStore.types';
import type {
	DatalistTableHeader,
	useTableStoreConfig,
} from '../types/tableStore.types';

interface TableHeadersStoreBodyParams {
	rawHeaders: DatalistTableHeader[];
	id: string;
}

export const tableHeadersStoreBody = ({
	rawHeaders,
	id,
}: TableHeadersStoreBodyParams) => {
	const isAllowed = (header: DatalistTableHeader) =>
		!header.access || !!unref(header.access());

	const allowedHeaders = rawHeaders.filter(isAllowed);

	/* headers may share a `field`, so it stays allowed while any of them is */
	const allowedFields = new Set(allowedHeaders.map((header) => header.field));
	const deniedFields = new Set(
		rawHeaders
			.filter((header) => !isAllowed(header))
			.map((header) => header.field)
			.filter((field) => !allowedFields.has(field)),
	);

	const headers = ref<DatalistTableHeader[]>(allowedHeaders);
	const isReorderingColumn = ref(false);

	const defaultShownFields = new Set(
		allowedHeaders
			.filter((header) => header.show)
			.map((header) => header.field),
	);

	const shownHeaders = computed(() => {
		return headers.value.filter((header) => header.show);
	});

	/* several columns may render from one api field, ask for it once */
	const fields = computed(() => {
		return [
			...new Set(shownHeaders.value.map((header) => header.field)),
		];
	});

	/* [Claude] default-shown fields the user has hidden, persisted to tell them apart from
	   a column added after `fields` were saved (WTEL-11106) */
	const hiddenFields = computed(() => {
		const shownFields = new Set(fields.value);
		return [
			...defaultShownFields,
		].filter((field) => !shownFields.has(field));
	});

	const sort = computed(() => {
		const encodeSortQuery = ({
			column,
			order,
		}: {
			column: DatalistTableHeader;
			order: DatalistTableHeader['sort'];
		}) =>
			`${sortToQueryAdapter(typeof order === 'boolean' ? undefined : order)}${column.field}`;

		const sortedCol = headers.value.find((header) => header.sort);

		return sortedCol
			? encodeSortQuery({
					column: sortedCol,
					order: sortedCol.sort,
				})
			: null;
	});

	const columnWidths = computed(() => {
		return headers.value.reduce<Record<string, string>>((acc, header) => {
			if (header.width) {
				acc[header.field] = header.width;
			}
			return acc;
		}, {});
	});

	// [Claude] widths of columns resized by the user only, default widths from header definitions are not included
	const resizedColumnWidths = computed(() => {
		return headers.value.reduce<Record<string, string>>((acc, header) => {
			if (header.resized && header.width) {
				acc[header.field] = header.width;
			}
			return acc;
		}, {});
	});

	const $reset = () => {
		headers.value = allowedHeaders;
	};

	const updateShownHeaders = (value: DatalistTableHeader[]) => {
		headers.value = value;
	};

	const setHeaderOrder = (orderedFields: string[]) => {
		const arrayFieldOrder = new Map<string, number[]>();
		headers.value.forEach((header, idx) => {
			if (!arrayFieldOrder.has(header.field)) {
				arrayFieldOrder.set(header.field, []);
			}
			const list = arrayFieldOrder.get(header.field);
			if (list) {
				list.push(idx);
			}
		});

		const newOrder: number[] = [];
		for (const field of orderedFields) {
			const indices = arrayFieldOrder.get(field);
			const next = indices?.shift();
			if (next !== undefined) {
				newOrder.push(next);
			}
		}

		const newOrderFiltered = newOrder
			.map((idx) => headers.value[idx])
			.filter((header) => header);

		/**
		 * @author @Oleksandr Palonnyi
		 *
		 * [WTEL-8038](https://webitel.atlassian.net/browse/WTEL-8038)
		 *
		 * Additionally, we append the `show: true` property to each item
		 * to ensure that all newly processed elements are visible by default.
		 * */
		return newOrderFiltered.map((item) => {
			return {
				...item,
				show: true,
			};
		});
	};

	const updateFields = (
		persistedFields: string[],
		persistedHiddenFields: string[],
	) => {
		/* persisted state predates the gate, and unknown fields are revived below;
		   an empty field is a leftover of a header persisted before it got a `field` */
		const fields = persistedFields.filter(
			(field) => field && !deniedFields.has(field),
		);

		const fieldsSet = new Set(fields);
		const hiddenFieldsSet = new Set(persistedHiddenFields);
		const mainFieldNames = new Set(headers.value.map((header) => header.field));

		// [Claude] a field in neither list is new, it keeps its default `show`
		const isShown = (header: DatalistTableHeader) =>
			fieldsSet.has(header.field) ||
			(!hiddenFieldsSet.has(header.field) && !!header.show);

		const mainHeaders = headers.value.map((header: DatalistTableHeader) => ({
			...header,
			show: isShown(header),
		}));

		// TODO(types): placeholders — the consuming app fills in `value`/`text`
		const customHeaders = fields
			.filter((field) => !mainFieldNames.has(field))
			.map(
				(field) =>
					({
						show: true,
						field,
						shouldBeInitialized: true,
					}) as DatalistTableHeader,
			);

		/* several headers may render from one field (e.g. icon + text), keep them all */
		const headersByField = new Map<string, DatalistTableHeader[]>();
		for (const header of [
			...mainHeaders,
			...customHeaders,
		]) {
			const list = headersByField.get(header.field) ?? [];
			list.push(header);
			headersByField.set(header.field, list);
		}

		const headersInPersistedOrder = fields.flatMap((field) => {
			const list = headersByField.get(field) ?? [];
			headersByField.delete(field);
			return list;
		});

		const hiddenHeaders = [
			...headersByField.values(),
		].flat();

		updateShownHeaders([
			...headersInPersistedOrder,
			...hiddenHeaders,
		]);
	};

	const updateSort = (
		column: DatalistTableHeader,
		options:
			| {
					order?: WtTableSortOrder;
			  }
			| WtTableSortOrder = {},
	) => {
		const getNextSortOrder = (sort: DatalistTableHeader['sort']) => {
			switch (sort) {
				case SortSymbols.NONE:
					return SortSymbols.ASC;
				case SortSymbols.ASC:
					return SortSymbols.DESC;
				case SortSymbols.DESC:
					return SortSymbols.NONE;
				default:
					return SortSymbols.ASC;
			}
		};

		const changeHeadersSort = ({
			headers,
			sortedHeader,
			order,
		}: {
			headers: DatalistTableHeader[];
			sortedHeader: DatalistTableHeader;
			order: WtTableSortOrder;
		}) => {
			return headers.map((header) => {
				if (header.sort === undefined) return header;

				// reset all headers by default
				let newSort: WtTableSortOrder = null;

				if (header.field === sortedHeader.field) {
					newSort = order;
				}

				return {
					...header,
					sort: newSort,
				};
			});
		};

		let order: WtTableSortOrder;

		if (typeof options === 'string') {
			order = options;
		} else if (options?.order !== undefined) {
			order = options.order;
		} else {
			order = getNextSortOrder(column.sort);
		}

		headers.value = changeHeadersSort({
			headers: headers.value,
			sortedHeader: column,
			order,
		});
	};

	let persistedStorageControllers: PersistedStorageController[] = [];

	const setupPersistence = async ({
		isNested = false,
	}: {
		isNested?: boolean;
	} = {}) => {
		/* order is the restore priority: a shared link wins over local columns */
		const fieldsStorages = isNested
			? [
					PersistedStorageType.LocalStorage,
				]
			: [
					PersistedStorageType.Route,
					PersistedStorageType.LocalStorage,
				];

		const hiddenFieldsName = 'hiddenFields';

		const fieldsStorage = usePersistedStorage({
			name: 'fields',
			value: fields,
			storages: fieldsStorages,
			storagePath: id,
			onStore: (save, { name }) => {
				const value = fields.value.join(',');
				return save({
					name,
					value,
				});
			},
			onRestore: async (restore, name) => {
				const value = (await restore(name)) as string;
				if (value) {
					// [Claude] restored here, as `fields` can't be restored without it
					const hiddenValue = (await restore(hiddenFieldsName)) as
						| string
						| undefined;
					return updateFields(
						value.split(','),
						hiddenValue ? hiddenValue.split(',') : [],
					);
				}
			},
		});

		const hiddenFieldsStorage = usePersistedStorage({
			name: hiddenFieldsName,
			value: hiddenFields,
			storages: fieldsStorages,
			storagePath: id,
			onStore: async (save, { name }) => {
				/* [Claude] recomputed with `fields` on every sort, so an empty one is not written.
				   A stale one is harmless: a field in `fields` is shown anyway */
				if (!hiddenFields.value.length) return;
				const value = hiddenFields.value.join(',');
				return save({
					name,
					value,
				});
			},
			// [Claude] restored by the `fields` storage above
			onRestore: async () => {},
		});

		const sortStorage = usePersistedStorage({
			name: 'sort',
			value: sort,
			...(isNested && {
				storages: [
					PersistedStorageType.SessionStorage,
				],
				storagePath: id,
			}),
		});

		/*
		 * [Claude] stored under a new name: legacy "columnWidths" mixes resized widths with default ones,
		 * so it can't tell which columns were resized. It's still restored, but as plain (min) widths
		 */
		const legacyColumnWidthsName = 'columnWidths';

		const restoreWidths = async (
			restore: (name: string) => Promise<unknown>,
			name: string,
			{
				resized,
			}: {
				resized: boolean;
			},
		) => {
			const value = (await restore(name)) as string;
			if (!value) return;

			const parsedWidths = JSON.parse(value);
			headers.value = headers.value.map((header) =>
				parsedWidths[header.field]
					? {
							...header,
							width: parsedWidths[header.field],
							resized,
						}
					: header,
			);
		};

		const columnWidthsStorage = usePersistedStorage({
			name: 'resizedColumnWidths',
			value: resizedColumnWidths,
			storages: [
				PersistedStorageType.LocalStorage,
			],
			storagePath: id,
			onStore: (save, { name }) => {
				const value = JSON.stringify(resizedColumnWidths.value);
				return save({
					name,
					value,
				});
			},
			onRestore: async (restore, name) => {
				// [Claude] sequentially, so resized widths override legacy ones
				await restoreWidths(restore, legacyColumnWidthsName, {
					resized: false,
				});
				await restoreWidths(restore, name, {
					resized: true,
				});
			},
		});

		persistedStorageControllers = [
			fieldsStorage,
			hiddenFieldsStorage,
			sortStorage,
			columnWidthsStorage,
		];

		return Promise.allSettled([
			fieldsStorage.restore(),
			hiddenFieldsStorage.restore(),
			sortStorage.restore(),
			columnWidthsStorage.restore(),
		]);
	};

	/* sequentially: every route write is a router.replace() on top of the current query */
	const syncPersistence = async () => {
		for (const controller of persistedStorageControllers) {
			await controller.sync();
		}
	};

	const getHeaderByField = (field: string) => {
		return headers.value.find((header) => header.field === field);
	};

	const columnResize = ({
		columnName,
		columnWidth,
	}: {
		columnName: string;
		columnWidth: string;
	}) => {
		const column = getHeaderByField(columnName);

		if (column) {
			column.width = columnWidth;
			column.resized = true;
		}
	};

	const columnReorder = (orderedFields: string[]) => {
		isReorderingColumn.value = true;

		const reordered = setHeaderOrder(orderedFields);
		const uniqueHeaders = headers.value.filter(
			(merged) => !reordered.some((r) => r.field === merged.field),
		);
		updateShownHeaders([
			...reordered,
			...uniqueHeaders,
		]);

		nextTick(() => {
			isReorderingColumn.value = false;
		});
	};

	return {
		headers,
		shownHeaders,
		fields,
		sort,
		columnWidths,
		isReorderingColumn,

		updateShownHeaders,
		updateSort,
		columnResize,
		columnReorder,

		setupPersistence,
		syncPersistence,
		$reset,
	};
};

export const createTableHeadersStore = <Entity extends Identifiable>(
	namespace: string,
	config: useTableStoreConfig<Entity>,
	{
		headers: rawHeaders,
	}: {
		headers: DatalistTableHeader[];
	},
) => {
	const id = `${namespace}/headers`;
	return createDatalistStore({
		storeBody: () =>
			tableHeadersStoreBody({
				rawHeaders,
				id,
			}),
		namespace: id,
		config,
	});
};
