import CSVExport from '../CSVExport';

const exportRow = async (row) => {
	const instance = new CSVExport(async () => ({
		items: [
			row,
		],
		next: false,
	}));
	const csv = await instance.stringify();
	return csv.split('\n')[1];
};

describe('CSVExport cell values', () => {
	it.each([
		[
			'=1+1',
			"'=1+1",
		],
		[
			'@sum',
			"'@sum",
		],
		[
			'+HYPERLINK(1)',
			"'+HYPERLINK(1)",
		],
		[
			'+380501234567',
			'+380501234567',
		],
		[
			'-5',
			'-5',
		],
		[
			'text',
			'text',
		],
	])('writes %s as %s', async (value, expected) => {
		expect(
			await exportRow({
				value,
			}),
		).toBe(expected);
	});

	it('prefixes a formula that comes from an object name', async () => {
		expect(
			await exportRow({
				value: {
					name: '=A1',
				},
			}),
		).toBe("'=A1");
	});
});
