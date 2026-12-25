import axios, { type AxiosRequestConfig } from 'axios';

const decodePathSeparators = (path: string) => {
	let current = path.replace(/[\t\n\r]/g, '');
	let previous: string;
	do {
		previous = current;
		current = previous
			.replace(/%25/g, '%')
			.replace(/%2e/gi, '.')
			.replace(/%2f/gi, '/')
			.replace(/%5c/gi, '\\');
	} while (current !== previous);
	return current;
};

export const hasDotSegment = (url: string) => {
	const [path] = url.split(/[?#]/);
	return decodePathSeparators(path)
		.split(/[\\/]/)
		.some((segment) => segment === '.' || segment === '..');
};

export const assertRequestPath = (url: string) => {
	if (hasDotSegment(url)) {
		throw new Error('Request path must not contain dot segments');
	}
};

export const encodePathParam = (value: unknown) =>
	encodeURIComponent(String(value));

export const getPageOrigin = () => {
	const origin = globalThis.location?.origin;
	return origin?.startsWith('http') ? origin : 'http://localhost';
};

const toOrigin = (url: string) => {
	try {
		return new URL(url, getPageOrigin()).origin;
	} catch {
		return null;
	}
};

export const isTrustedRequestOrigin = ({
	url,
	baseURL,
	allowAbsoluteUrls,
}: AxiosRequestConfig) => {
	const origin = toOrigin(
		axios.getUri({
			url,
			baseURL,
			allowAbsoluteUrls,
		}),
	);
	return (
		!!origin &&
		[
			getPageOrigin(),
			toOrigin(baseURL ?? ''),
		].includes(origin)
	);
};
