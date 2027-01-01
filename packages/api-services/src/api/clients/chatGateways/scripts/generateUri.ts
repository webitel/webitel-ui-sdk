/**
 * Generates a random URI for chat gateways
 * @returns A random URI string
 */
export const generateUri = () => {
	const length = 31;
	const charset = 'abcdefghijklmnopqrstuvwxyz';
	const values = crypto.getRandomValues(new Uint32Array(length));
	return `/${Array.from(values, (value) => charset[value % charset.length]).join('')}`;
};
