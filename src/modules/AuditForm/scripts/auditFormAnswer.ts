import type { WebitelAuditV1Answer } from '@webitel/api-services/gen/models';

export const replaceAnswerValue = (
	answer: WebitelAuditV1Answer | null,
	value: Pick<WebitelAuditV1Answer, 'score' | 'optionId' | 'na'>,
): WebitelAuditV1Answer => ({
	...answer,
	score: undefined,
	optionId: undefined,
	na: undefined,
	...value,
});

export const hasAnswerValue = (answer: WebitelAuditV1Answer | null) =>
	answer?.score != null || !!answer?.optionId || !!answer?.na;
