import { mount } from '@vue/test-utils';

import WtContentWrapper from '../../../components/wt-content-wrapper/wt-content-wrapper.vue';
import WtLayout from '../../../components/wt-layout/wt-layout.vue';
import WtPage from '../../../components/wt-page/wt-page.vue';
import { ComponentDensity } from '../../../enums';

const mountTree = ({ page, layout, wrapper } = {}) =>
	mount({
		components: {
			WtPage,
			WtLayout,
			WtContentWrapper,
		},
		template: `
      <wt-page :density="page">
        <wt-layout :density="layout">
          <wt-content-wrapper :density="wrapper" />
        </wt-layout>
      </wt-page>
    `,
		data: () => ({
			page,
			layout,
			wrapper,
		}),
	});

const densityOf = (tree, selector) =>
	Object.values(ComponentDensity).find((density) =>
		tree.find(selector).classes(`${selector.slice(1)}--density-${density}`),
	);

describe('useDensity', () => {
	it('uses default density when no density is set', () => {
		const tree = mountTree();
		expect(densityOf(tree, '.wt-page')).toBe(ComponentDensity.DEFAULT);
		expect(densityOf(tree, '.wt-layout')).toBe(ComponentDensity.DEFAULT);
		expect(densityOf(tree, '.wt-content-wrapper')).toBe(
			ComponentDensity.DEFAULT,
		);
	});

	it('passes page density down to layout and content wrapper', () => {
		const tree = mountTree({
			page: ComponentDensity.COMPACT,
		});
		expect(densityOf(tree, '.wt-layout')).toBe(ComponentDensity.COMPACT);
		expect(densityOf(tree, '.wt-content-wrapper')).toBe(
			ComponentDensity.COMPACT,
		);
	});

	it('lets layout density override page density for its children', () => {
		const tree = mountTree({
			page: ComponentDensity.COMPACT,
			layout: ComponentDensity.COMFORTABLE,
		});
		expect(densityOf(tree, '.wt-page')).toBe(ComponentDensity.COMPACT);
		expect(densityOf(tree, '.wt-layout')).toBe(ComponentDensity.COMFORTABLE);
		expect(densityOf(tree, '.wt-content-wrapper')).toBe(
			ComponentDensity.COMFORTABLE,
		);
	});

	it('lets content wrapper density override inherited density', () => {
		const tree = mountTree({
			page: ComponentDensity.COMPACT,
			wrapper: ComponentDensity.COMFORTABLE,
		});
		expect(densityOf(tree, '.wt-layout')).toBe(ComponentDensity.COMPACT);
		expect(densityOf(tree, '.wt-content-wrapper')).toBe(
			ComponentDensity.COMFORTABLE,
		);
	});

	it('updates children when page density changes', async () => {
		const tree = mountTree({
			page: ComponentDensity.COMPACT,
		});
		await tree.setData({
			page: ComponentDensity.COMFORTABLE,
		});
		expect(densityOf(tree, '.wt-content-wrapper')).toBe(
			ComponentDensity.COMFORTABLE,
		);
	});
});
