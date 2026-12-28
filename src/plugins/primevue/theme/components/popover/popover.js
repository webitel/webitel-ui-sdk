import { PopoverScheme } from '@webitel/styleguide/component-schemes';
import { WtTypography } from '@webitel/styleguide/enums';

import { generateWtTypographyCustomCss } from '../../_shared/generators/generateWtTypographyCustomCss';

const popover = {
	root: PopoverScheme.sizes,
	colorScheme: PopoverScheme.colorScheme,
	css: ({ dt }) => `
		.p-popover {
			max-width: ${dt('popover.maxWidth')};
		}

		.p-popover.wt-popover--no-animation {
			animation: none;
		}

		.p-popover-content {
			word-break: break-word;
			${generateWtTypographyCustomCss({
				dt,
				typo: WtTypography.Body1,
			})}
		}
	`,
};

export default popover;
