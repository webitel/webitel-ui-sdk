import { cloneDeep, get, set } from 'lodash-es';

const starToSearchTransformer =
	(path = 'search') =>
	(params: object) => {
		const copy = cloneDeep(params);
		const value: string | undefined = get(copy, path);
		if (!value || value.slice(-1) === '*') return copy;
		return set(copy, path, `${value}*`);
	};

export default starToSearchTransformer;
