import { flushPromises, mount, shallowMount } from '@vue/test-utils';
import { EngineAuditQuestionType } from '@webitel/api-services/gen/models';
import Sortable from 'sortablejs';
import { describe, expect, it } from 'vitest';
import { ref } from 'vue';

import AuditForm from '../audit-form.vue';
import AuditFormQuestionScore from '../form-questions/score/audit-form-question-score.vue';

const countScores = (min: unknown, max: unknown) =>
	shallowMount(AuditFormQuestionScore, {
		props: {
			question: {
				min,
				max,
			},
			mode: 'read',
		},
	}).findAllComponents({
		name: 'wt-radio',
	}).length;

const scoreQuestion = {
	question: 'q',
	type: EngineAuditQuestionType.QuestionScore,
	min: 1,
	max: 5,
};

const mountForm = (props: Record<string, unknown>) =>
	mount(AuditForm, {
		props: {
			questions: [
				scoreQuestion,
				scoreQuestion,
			],
			...props,
		},
		attachTo: document.body,
	});

const getSortable = (wrapper: ReturnType<typeof mountForm>) =>
	Sortable.get(
		wrapper.find('.audit-form__sortable-wrapper').element as HTMLElement,
	);

describe('AuditForm score range', () => {
	it.each([
		[
			0,
			10,
			11,
		],
		[
			0,
			1e6,
			101,
		],
		[
			-1e9,
			1e9,
			101,
		],
		[
			0,
			Number.POSITIVE_INFINITY,
			0,
		],
		[
			0,
			2 ** 53,
			0,
		],
		[
			5,
			1,
			0,
		],
	])('renders a limited set of scores from %s to %s', (min, max, count) => {
		expect(countScores(min, max)).toBe(count);
	});
});

describe('AuditForm readonly', () => {
	it('does not allow reordering and follows the prop', async () => {
		const wrapper = mountForm({
			mode: 'create',
			readonly: true,
		});

		expect(getSortable(wrapper)?.option('disabled')).toBe(true);
		expect(wrapper.find('.audit-form-question-read__drag-icon').exists()).toBe(
			false,
		);

		await wrapper.setProps({
			readonly: false,
		});

		expect(getSortable(wrapper)?.option('disabled')).toBe(false);
		expect(wrapper.find('.audit-form-question-read__drag-icon').exists()).toBe(
			true,
		);

		wrapper.unmount();
	});

	it('blocks answers and saving in fill mode', async () => {
		const answers = ref([]);
		const wrapper = mountForm({
			mode: 'fill',
			readonly: true,
			answers: answers.value,
		});
		await flushPromises();

		const radios = wrapper.findAllComponents({
			name: 'wt-radio',
		});
		expect(radios.length).toBeGreaterThan(0);
		expect(radios.every((radio) => radio.props('disabled'))).toBe(true);

		radios[0].vm.$emit('update:selected', 1);
		await flushPromises();

		expect(wrapper.emitted('update:answers') ?? []).not.toContainEqual([
			expect.arrayContaining([
				expect.objectContaining({
					score: 1,
				}),
			]),
		]);
		expect(
			wrapper
				.findComponent({
					name: 'audit-form-footer',
				})
				.find('button')
				.attributes('disabled'),
		).toBeDefined();

		wrapper.unmount();
	});

	it('keeps answers editable without readonly', async () => {
		const wrapper = mountForm({
			mode: 'fill',
			answers: [],
		});
		await flushPromises();

		expect(
			wrapper
				.findAllComponents({
					name: 'wt-radio',
				})
				.some((radio) => radio.props('disabled')),
		).toBe(false);

		wrapper.unmount();
	});
});
