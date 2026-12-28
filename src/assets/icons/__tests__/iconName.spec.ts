import { IconName } from '../../../enums';
import icons from '../sprite';

describe('IconName', () => {
	it('names every ui-sdk icon, and nothing else', () => {
		expect(Object.values(IconName).sort()).toEqual(Object.keys(icons).sort());
	});
});
