import type {
	EngineQuestion,
	EngineQuestionOption,
} from '@webitel/api-services/gen/models';

export type AuditFormQuestionOptionsModel = EngineQuestion & {
	options?: (EngineQuestionOption & {
		id?: string;
	})[];
};
