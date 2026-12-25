export const moveTokenToHeader = (
	url: string,
): {
	url: string;
	options?: RequestInit;
} => {
	if (!/[?&]access_token=/.test(url))
		return {
			url,
		};

	const parsedUrl = new URL(url, window.location.href);
	const token = parsedUrl.searchParams.get('access_token') as string;
	parsedUrl.searchParams.delete('access_token');

	return {
		url: parsedUrl.toString(),
		options: {
			headers: {
				'X-Webitel-Access': token,
			},
		},
	};
};
