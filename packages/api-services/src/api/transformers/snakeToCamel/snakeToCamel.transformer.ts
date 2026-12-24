import {
	type CaseConvertOptions,
	objSnakeToCamel,
} from '../../../utils/api/caseConverters';

/** `skipKeysOrOptions`: the `skipKeys` array, as before, or `CaseConvertOptions` */
const snakeToCamelTransformer =
	(skipKeysOrOptions: string[] | CaseConvertOptions = []) =>
	(obj: unknown) =>
		objSnakeToCamel(obj, skipKeysOrOptions);
export default snakeToCamelTransformer;
