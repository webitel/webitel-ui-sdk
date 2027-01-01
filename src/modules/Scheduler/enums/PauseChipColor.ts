export const PauseChipColor = {
	Amber: 'amber',
	Blue: 'blue',
	Teal: 'teal',
	Purple: 'purple',
	LightBlue: 'light-blue',
	Green: 'green',
	Orange: 'orange',
	Red: 'red',
	Pink: 'pink',
	Indigo: 'indigo',
} as const;

export type PauseChipColor =
	(typeof PauseChipColor)[keyof typeof PauseChipColor];
