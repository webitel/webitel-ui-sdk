import { cloneDeep, get, set } from 'lodash-es';

const starToSearchTransformer =
	(path = 'search') =>
	(params: object) => {
		const copy = cloneDeep(params);
		const value: unknown = get(copy, path);
		if (typeof value !== 'string' || !value || value.endsWith('*')) return copy;
		return set(copy, path, `${value}*`);
	};

export default starToSearchTransformer;
