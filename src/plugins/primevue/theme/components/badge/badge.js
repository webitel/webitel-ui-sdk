import { BadgeScheme } from '@webitel/styleguide/component-schemes';

const colors = [
	'secondary',
	'info',
	'success',
	'warn',
	'error',
	'online',
	'dnd',
	'busy',
	'pause',
	'onlineCc',
	'offline',
];

const generateCustomColorCss = ({ colorName, dt }) => `
        .wt-badge--color-${colorName} {
            background: ${dt(`badge.${colorName}.background`)};
            color: ${dt(`badge.${colorName}.color`)};
        }
`;

const generateCustomSizeCss = ({ size, dt }) => `
        .wt-badge--size-${size} {
            box-sizing: border-box;
            min-width: ${dt(`badge.${size}.minWidth`)};
            height: ${dt(`badge.${size}.height`)};
            padding: 0 ${dt(`badge.${size}.padding`)};
            font-size: ${dt(`badge.${size}.fontSize`)};
            line-height: ${dt(`badge.${size}.height`)};
            font-variant-numeric: tabular-nums;
        }
`;

const badge = {
	root: BadgeScheme.sizes,
	colorScheme: BadgeScheme.colorScheme,

	css: ({ dt }) => `
    ${generateCustomSizeCss({
			size: 'sm',
			dt,
		})}
    ${generateCustomSizeCss({
			size: 'md',
			dt,
		})}
    ${generateCustomSizeCss({
			size: 'lg',
			dt,
		})}

    /* [Claude] single-char badge (PrimeVue adds p-badge-circle) stays a circle: no side padding */
    .wt-badge.p-badge-circle {
        padding: 0;
    }

    ${colors
			.map((color) =>
				generateCustomColorCss({
					colorName: color,
					dt,
				}),
			)
			.join('')}
  `,
};

export default badge;
