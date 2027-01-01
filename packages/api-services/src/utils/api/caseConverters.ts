export const snakeToCamel = (str: string) =>
	str.replace(/([a-z])([_])([a-z])/g, (_group, p1: string, _p2, p3: string) =>
		[
			p1,
			p3.toUpperCase(),
		].join(''),
	);

export const camelToSnake = (str: string) =>
	str.replace(/([a-z])([A-Z])/g, (_group, p1: string, p2: string) =>
		[
			p1,
			'_',
			p2.toLowerCase(),
		].join(''),
	);

export const kebabToCamel = (str: string) =>
	str.replace(/([-_][a-z])/g, (group) => group.toUpperCase().replace('-', ''));

export const camelToKebab = (str: string) =>
	str.replace(/([A-Z])/g, (group) => group.toLowerCase().replace('', '-'));

export const kebabToSnake = (str: string) =>
	str.replace(/([-_][a-z])/g, (group) => group.replace('-', '_'));

export const snakeToKebab = (str: string) =>
	str.replace(/([-_][a-z])/g, (group) => group.replace('_', '-'));

/** TODO(types): the key rename makes input and output shapes unrelated. */
// biome-ignore lint/suspicious/noExplicitAny: see TODO above
type ConvertibleValue = any;

/**
 * Options of the `obj*` converters and the `snakeToCamel` / `camelToSnake`
 * transformers. Leaving one out keeps the behavior from before it existed.
 */
export type CaseConvertOptions = {
	/** keys whose value is copied as-is (key included), at any depth */
	skipKeys?: string[];
	/**
	 * convert string items of arrays as well as keys. `true` (default): every
	 * array; `false`: none, keys only; a list of keys: only arrays under those
	 * keys, e.g. `['fields']` for a field list sent as query params
	 */
	convertArrayValues?: boolean | string[];
	/**
	 * dot paths of source keys (array indices left out) whose value is copied
	 * as-is; the key itself is converted. E.g. `'variable_set_event.variables'`
	 */
	stopPaths?: string[];
	/**
	 * `snakeToCamel` only: convert every segment, so `a_b_c` becomes `aBC`
	 * (default: `aB_c`)
	 */
	strictSegments?: boolean;
};

/** `skipKeys` alone, as the converters took it before the options */
type CaseConvertArg = string[] | CaseConvertOptions;

const toOptions = (arg: CaseConvertArg = []): CaseConvertOptions =>
	Array.isArray(arg)
		? {
				skipKeys: arg,
			}
		: arg;

/** `snakeToCamel` that also converts a segment right after a one-letter one */
const snakeToCamelStrict = (str: string) =>
	str.replace(/(?<=[a-z])_([a-z])/g, (_group, letter: string) =>
		letter.toUpperCase(),
	);

const shouldConvertArrayValues = (
	convertArrayValues: CaseConvertOptions['convertArrayValues'],
	key: string | undefined,
) =>
	Array.isArray(convertArrayValues)
		? key !== undefined && convertArrayValues.includes(key)
		: convertArrayValues !== false;

const unsafeKeys = [
	'__proto__',
	'constructor',
	'prototype',
];

const convertObject = (
	obj: ConvertibleValue,
	converter: (str: string) => string,
	options: CaseConvertOptions,
	path: string[] = [],
): ConvertibleValue => {
	if (!obj) return obj;
	const { skipKeys = [], convertArrayValues, stopPaths = [] } = options;
	if (Array.isArray(obj)) {
		const convertValues = shouldConvertArrayValues(
			convertArrayValues,
			path[path.length - 1],
		);
		return obj.map((value) => {
			if (typeof value === 'object') {
				return convertObject(value, converter, options, path);
			}
			if (typeof value === 'string' && convertValues) return converter(value);
			return value; // number
		});
	}
	const newObj: Record<string, ConvertibleValue> = {};
	Object.keys(obj).forEach((oldKey) => {
		if (unsafeKeys.includes(oldKey)) return;
		if (skipKeys.includes(oldKey)) {
			newObj[oldKey] = obj[oldKey];
			return;
		}
		const newKey = converter(oldKey);
		const keyPath = [
			...path,
			oldKey,
		];
		let value = obj[oldKey];
		if (
			!stopPaths.includes(keyPath.join('.')) &&
			(Array.isArray(value) ||
				(value !== null && value !== undefined && value.constructor === Object))
		) {
			value = convertObject(value, converter, options, keyPath);
		}
		newObj[newKey] = value;
	});

	return newObj;
};

export const objSnakeToCamel = (
	obj: ConvertibleValue,
	skipKeysOrOptions: CaseConvertArg = [],
) => {
	const options = toOptions(skipKeysOrOptions);
	return convertObject(
		obj,
		options.strictSegments ? snakeToCamelStrict : snakeToCamel,
		options,
	);
};

export const objCamelToSnake = (
	obj: ConvertibleValue,
	skipKeysOrOptions: CaseConvertArg = [],
) => {
	return convertObject(obj, camelToSnake, toOptions(skipKeysOrOptions));
};

export const objCamelToKebab = (
	obj: ConvertibleValue,
	skipKeysOrOptions: CaseConvertArg = [],
) => {
	return convertObject(obj, camelToKebab, toOptions(skipKeysOrOptions));
};
