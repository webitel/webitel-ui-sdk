import type { IconRepositoryEntry } from './iconsRepository';
import icons from './sprite';

// [Claude] Every ui-sdk icon, for the default install (src/install.ts). Kept out of iconsRepository.ts, so wt-icon doesn't pull the whole sprite into apps that register only their own icons (the lean install).
export const allIcons: IconRepositoryEntry[] = Object.entries(icons).map(
	([iconName, svg]) => ({
		iconName,
		svg,
	}),
);
