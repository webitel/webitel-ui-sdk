import { createApp } from 'vue';

const ICON = '<svg viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>';

// [Claude] A fresh copy of the module each time, like the separate copies in ui-sdk's dist and src.
const importRepository = async () => {
	vi.resetModules();
	return import('../iconsRepository');
};

describe('iconsRepository', () => {
	beforeEach(async () => {
		(await import('../iconsRepository')).iconsRepository.clear();
	});

	it('is one store for every copy of the module', async () => {
		const first = await importRepository();
		const second = await importRepository();

		first.fillIconsRepository({
			icons: [
				{
					iconName: 'shared',
					svg: ICON,
				},
			],
		});

		expect(second.iconsRepository).toBe(first.iconsRepository);
		expect(second.getIconFromRepository('shared')).toContain('<path');
	});

	it('sanitizes an icon when it is read, however it got into the store', async () => {
		const { iconsRepository, getIconFromRepository } = await importRepository();

		iconsRepository.set(
			'unsafe',
			'<svg><script>alert(1)</script><path d="M0 0"/></svg>',
		);

		const svg = getIconFromRepository('unsafe');
		expect(svg).not.toContain('<script');
		expect(svg).not.toContain('alert');
	});

	it('returns nothing for an icon nobody registered', async () => {
		const { getIconFromRepository } = await importRepository();

		expect(getIconFromRepository('missing')).toBeUndefined();
	});

	it('has no icons until an install registers them', async () => {
		const { getIconFromRepository } = await importRepository();

		expect(getIconFromRepository('close')).toBeUndefined();
	});

	it('gets only the icons the lean install is given', async () => {
		const { getIconFromRepository } = await importRepository();
		const { default: WebitelUiLean } = await import('../../../install.lean');

		createApp({}).use(WebitelUiLean, {
			icons: {
				close: ICON,
			},
		});

		expect(getIconFromRepository('close')).toContain('<path');
		expect(getIconFromRepository('chat')).toBeUndefined();
		// [Claude] The first import of the lean install loads PrimeVue and the Webitel theme.
	}, 30_000);

	it('gets every ui-sdk icon from the default install', async () => {
		const { getIconFromRepository } = await importRepository();
		const { allIcons } = await import('../allIcons');

		await import('../../../install');

		expect(allIcons.length).toBeGreaterThan(200);
		for (const { iconName } of allIcons) {
			expect(getIconFromRepository(iconName)).toBeTruthy();
		}
		// [Claude] The default install pulls in every component, vidstack and the global CSS.
	}, 60_000);
});
