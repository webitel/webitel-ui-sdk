interface GetStorageFileUrlParams {
	id: string;
	type?: string;
}

export const getStorageFileUrl = ({
	id,
	type,
}: GetStorageFileUrlParams): string => {
	const token = localStorage.getItem('access-token');
	if (!token) return '';

	let url = `${import.meta.env.VITE_API_URL}/storage/file/${encodeURIComponent(id)}/download?access_token=${encodeURIComponent(token)}`;

	const source = type?.match(/source=[^;]+/)?.[0];
	if (source && /^source=[A-Za-z0-9_-]+$/.test(source))
		url = `${url}&${source}`;

	return url;
};
