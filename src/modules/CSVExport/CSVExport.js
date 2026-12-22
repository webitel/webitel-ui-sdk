import stringify from 'csv-stringify/lib/sync.js';
import { saveAs } from 'file-saver-es';

import { objSnakeToCamel } from '../../scripts/caseConverters.js';

const startsAsFormula = (value) =>
	/^[=@\t\r]/.test(value) ||
	(/^[+-]/.test(value) && !/^[+-]?[\d\s().-]+$/.test(value));

const escapeFormula = (value) =>
	typeof value === 'string' && startsAsFormula(value) ? `'${value}` : value;

const cast = {
	string: escapeFormula,
	object: (separator) => {
		const cast = (object) => {
			if (Array.isArray(object)) {
				return object.map((item) => cast(item)).join(separator);
			}
			return object.name || JSON.stringify(object);
		};
		return (object) => escapeFormula(cast(object));
	},
};

export default class CSVExport {
	filename = 'export';

	fetchMethod = null;

	downloadProgress = {
		count: 0,
	};

	constructor(fetchMethod, { filename, delimiter } = {}) {
		if (!fetchMethod) throw new Error('fetch method should be specified!');
		this.fetchMethod = fetchMethod;
		this.filename = filename;
		this.delimiter = delimiter || ',';
	}

	static _getStringifyOptions(delimiter) {
		const defaultOptions = {
			header: true,
			delimiter,
		};
		const localStorageOptions =
			JSON.parse(localStorage.getItem('csv-export-options')) || {};
		return {
			...defaultOptions,
			...localStorageOptions,
			cast: {
				string: cast.string,
				object: cast.object(localStorageOptions.valueDelimiter || ' | '),
			},
		};
	}

	resetProgress() {
		this.downloadProgress = {
			count: 0,
		};
		this.zippingProgress = {
			percent: 0,
		};
	}

	save(csv) {
		// Prepending '\uFEFF' (the BOM) forces these applications to treat the file as UTF-8,
		// ensuring that non-ASCII characters, such as Cyrillic, are displayed correctly.
		const bom = '\uFEFF';
		const blob = new Blob(
			[
				bom + csv,
			],
			{
				type: 'data:text/csv;charset=utf-8',
			},
		);
		saveAs(blob, `${this.filename}.csv`);
	}

	async stringify(params = {}) {
		let csv = '';
		let isNext = false;
		// why _columns? https://webitel.atlassian.net/browse/DEV-3797
		let columns =
			params._columns ||
			(params?.fields ? objSnakeToCamel(params?.fields) : []);
		let page = 1;

		do {
			const { items, next } = await this.fetchMethod({
				...params,
				page,
			});
			if (!columns.length && items.length) {
				const keySet = new Set(items.flatMap(Object.keys));
				columns = [
					...keySet,
				].filter((key) => !key.startsWith('_'));
			}

			const options = {
				...CSVExport._getStringifyOptions(params.delimiter),
				columns,
			};

			csv += stringify(items, options);
			this.downloadProgress.count += items.length;

			isNext = next;
			page += 1;
		} while (isNext);
		return csv;
	}

	async export(params) {
		const csv = await this.stringify(params);
		this.save(csv);
		this.resetProgress();
	}
}
