import {
	type CaseConvertOptions,
	objCamelToSnake,
} from '../../../utils/api/caseConverters';

/** `skipKeysOrOptions`: the `skipKeys` array, as before, or `CaseConvertOptions` */
const camelToSnakeTransformer =
	(skipKeysOrOptions: string[] | CaseConvertOptions = []) =>
	(obj: unknown) =>
		objCamelToSnake(obj, skipKeysOrOptions);
export default camelToSnakeTransformer;
