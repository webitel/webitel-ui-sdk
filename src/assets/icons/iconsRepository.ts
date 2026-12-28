import dompurify from 'dompurify';

export type IconRepositoryEntry = {
	iconName: string;
	svg: string;
};

type IconsStore = Map<
	IconRepositoryEntry['iconName'],
	IconRepositoryEntry['svg']
>;

// [Claude] One store per page, shared by every copy of this module: `@webitel/ui-sdk` (dist) and `@webitel/ui-sdk/components/*` (src) each bundle their own, and an icon registered through either has to reach every wt-icon. The repository no longer fills itself: the default install registers all ui-sdk icons (src/install.ts), the lean install only the ones the app passes in (src/install.lean.ts).
const STORE_KEY = Symbol.for('@webitel/ui-sdk/icons-repository');
const scope = globalThis as unknown as Record<symbol, IconsStore | undefined>;

scope[STORE_KEY] ??= new Map();

export const iconsRepository: IconsStore = scope[STORE_KEY];

// [Claude] The store is reachable from the page, so an icon is sanitized when wt-icon reads it, not when it is added: whatever gets into the store, v-html only ever sees cleaned SVG. Cached per SVG string, so each icon is cleaned once per module copy.
const sanitizedSvgs = new Map<string, string>();

const sanitize = (rawSvg: string): string => {
	// should check for ssr coz dompurify is not available in ssr, and vitepress is ssr
	// https://github.com/vercel/next.js/issues/46893
	if (import.meta.env.SSR) return rawSvg;
	let svg = sanitizedSvgs.get(rawSvg);
	if (svg === undefined) {
		svg = dompurify.sanitize(rawSvg);
		sanitizedSvgs.set(rawSvg, svg);
	}
	return svg;
};

export function getIconFromRepository(iconName: string) {
	const rawSvg = iconsRepository.get(iconName);
	return rawSvg === undefined ? undefined : sanitize(rawSvg);
}

export function fillIconsRepository({
	icons,
}: {
	icons: IconRepositoryEntry[];
}) {
	icons.forEach(({ iconName, svg }) => {
		iconsRepository.set(iconName, svg);
	});
}
