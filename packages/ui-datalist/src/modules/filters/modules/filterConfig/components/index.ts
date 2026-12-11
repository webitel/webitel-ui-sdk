import type { Component } from 'vue';

import { FilterOption } from '../enums/FilterOption';
import DateTimeOptionsFilterValueField from './_shared/date-time-filter/date-time-options/date-time-options-filter-value-field.vue';
import DateTimeOptionsFilterValuePreview from './_shared/date-time-filter/date-time-options/date-time-options-filter-value-preview.vue';
import StringFilterValueField from './_shared/string-filter/string-filter-value-field.vue';
import StringFilterValuePreview from './_shared/string-filter/string-filter-value-preview.vue';
import ActionFilter from './action/action-filter-value-field.vue';
import ActionFilterPreview from './action/action-filter-value-preview.vue';
import { createAgentFilterConfig } from './agent';
import AgentFilter from './agent/agent-filter-value-field.vue';
import AgentFilterPreview from './agent/agent-filter-value-preview.vue';
import AgentStatusFilter from './agent-status/agent-status-filter-value-field.vue';
import AgentStatusFilterPreview from './agent-status/agent-status-filter-value-preview.vue';
import AmdResultFilter from './amd-result/amd-result-filter-value-field.vue';
import AmdResultFilterPreview from './amd-result/amd-result-filter-value-preview.vue';
import { createAuditorFilterConfig } from './auditor';
import AuditorFilter from './auditor/auditor-filter-value-field.vue';
import AuditorFilterPreview from './auditor/auditor-filter-value-preview.vue';
import { createBucketFilterConfig } from './bucket';
import BucketFilter from './bucket/bucket-filter-value-field.vue';
import BucketFilterPreview from './bucket/bucket-filter-value-preview.vue';
import CallDirectionFilterValueField from './call-direction/call-direction-filter-value-field.vue';
import CallDirectionFilterValuePreview from './call-direction/call-direction-filter-value-preview.vue';
import CallReportingResultFilter from './call-reporting-result/call-reporting-result-filter-value-field.vue';
import CallReportingResultFilterPreview from './call-reporting-result/call-reporting-result-filter-value-preview.vue';
import CaseActualReactionTimeFilterValueField from './case-actual-reaction-time/case-actual-reaction-time-filter-value-field.vue';
import CaseActualReactionTimeFilterValuePreview from './case-actual-reaction-time/case-actual-reaction-time-filter-value-preview.vue';
import CaseActualResolutionTimeFilterValueField from './case-actual-resolution-time/case-actual-resolution-time-filter-value-field.vue';
import CaseActualResolutionTimeFilterValuePreview from './case-actual-resolution-time/case-actual-resolution-time-filter-value-preview.vue';
import { createCaseAssigneeFilterConfig } from './case-assignee';
import { createCaseAuthorFilterConfig } from './case-author';
import CaseAuthorFilterValueField from './case-author/case-author-filter-value-field.vue';
import CaseAuthorFilterValuePreview from './case-author/case-author-filter-value-preview.vue';
import { createCaseCloseReasonGroupsFilterConfig } from './case-close-reason-groups';
import CaseCloseReasonGroupsFilterValueField from './case-close-reason-groups/case-close-reason-groups-filter-value-field.vue';
import CaseCloseReasonGroupsFilterValuePreview from './case-close-reason-groups/case-close-reason-groups-filter-value-preview.vue';
import { createCaseImpactedFilterConfig } from './case-impacted';
import CaseImpactedFilterValueField from './case-impacted/case-impacted-filter-value-field.vue';
import CaseImpactedFilterValuePreview from './case-impacted/case-impacted-filter-value-preview.vue';
import { createCasePriorityFilterConfig } from './case-priority';
import CasePriorityFilterValueField from './case-priority/case-priority-filter-value-field.vue';
import CasePriorityFilterValuePreview from './case-priority/case-priority-filter-value-preview.vue';
import CaseReactionTimeFilterValueField from './case-reaction-time/case-reaction-time-filter-value-field.vue';
import CaseReactionTimeFilterValuePreview from './case-reaction-time/case-reaction-time-filter-value-preview.vue';
import { createCaseReporterFilterConfig } from './case-reporter';
import CaseReporterFilterValueField from './case-reporter/case-reporter-filter-value-field.vue';
import CaseReporterFilterValuePreview from './case-reporter/case-reporter-filter-value-preview.vue';
import CaseResolutionTimeFilterValueField from './case-resolution-time/case-resolution-time-filter-value-field.vue';
import CaseResolutionTimeFilterValuePreview from './case-resolution-time/case-resolution-time-filter-value-preview.vue';
import { createCaseServiceFilterConfig } from './case-service';
import CaseServiceFilterValueField from './case-service/case-service-filter-value-field.vue';
import CaseServiceFilterValuePreview from './case-service/case-service-filter-value-preview.vue';
import { createCaseSlaFilterConfig } from './case-sla';
import CaseSlaFilterValueField from './case-sla/case-sla-filter-value-field.vue';
import CaseSlaFilterValuePreview from './case-sla/case-sla-filter-value-preview.vue';
import { createCaseSlaConditionFilterConfig } from './case-sla-condition';
import CaseSlaConditionFilterValueField from './case-sla-condition/case-sla-condition-filter-value-field.vue';
import CaseSlaConditionFilterValuePreview from './case-sla-condition/case-sla-condition-filter-value-preview.vue';
import { createCaseSourceFilterConfig } from './case-source';
import CaseSourceFilterValueField from './case-source/case-source-filter-value-field.vue';
import CaseSourceFilterValuePreview from './case-source/case-source-filter-value-preview.vue';
import { createCaseStatusFilterConfig } from './case-status';
import CaseStatusFilterValueField from './case-status/case-status-filter-value-field.vue';
import CaseStatusFilterValuePreview from './case-status/case-status-filter-value-preview.vue';
import { createContactFilterConfig } from './contact';
import ContactFilter from './contact/contact-filter-value-field.vue';
import ContactFilterPreview from './contact/contact-filter-value-preview.vue';
import { createContactGroupFilterConfig } from './contact-group';
import ContactGroupFilter from './contact-group/contact-group-filter-value-field.vue';
import ContactGroupFilterPreview from './contact-group/contact-group-filter-value-preview.vue';
import { createContactLabelFilterConfig } from './contact-label';
import ContactLabelFilter from './contact-label/contact-label-filter-value-field.vue';
import ContactLabelFilterPreview from './contact-label/contact-label-filter-value-preview.vue';
import { createContactOwnerFilterConfig } from './contact-owner';
import ContactOwnerFilter from './contact-owner/contact-owner-filter-value-field.vue';
import ContactOwnerFilterPreview from './contact-owner/contact-owner-filter-value-preview.vue';
import FlowTypeFilter from './flow-type/flow-type-filter-value-field.vue';
import FlowTypeFilterPreview from './flow-type/flow-type-filter-value-preview.vue';
import { createGatewayFilterConfig } from './gateway';
import GatewayFilter from './gateway/gateway-filter-value-field.vue';
import GatewayFilterPreview from './gateway/gateway-filter-value-preview.vue';
import { createGranteeFilterConfig } from './grantee';
import GranteeFilter from './grantee/grantee-filter-value-field.vue';
import GranteeFilterPreview from './grantee/grantee-filter-value-preview.vue';
import HangupCauseFilterValueField from './hangup-cause/hangup-cause-filter-value-field.vue';
import HangupCauseFilterValuePreview from './hangup-cause/hangup-cause-filter-value-preview.vue';
import HasAttachmentFilter from './has-attachment/has-attachment-filter-value-field.vue';
import HasAttachmentFilterPreview from './has-attachment/has-attachment-filter-value-preview.vue';
import HasFileFilter from './has-file/has-file-filter-value-field.vue';
import HasFileFilterPreview from './has-file/has-file-filter-value-preview.vue';
import HasRatingFilterValueField from './has-rating/has-rating-filter-value-field.vue';
import HasRatingFilterValuePreview from './has-rating/has-rating-filter-value-preview.vue';
import HasTranscriptionFilter from './has-transcription/has-transcription-filter-value-field.vue';
import HasTranscriptionFilterPreview from './has-transcription/has-transcription-filter-value-preview.vue';
import HasUserFilter from './has-user/has-user-filter-value-field.vue';
import HasUserFilterPreview from './has-user/has-user-filter-value-preview.vue';
import InteractionHandledByFilter from './interaction-handled-by/interaction-handled-by-filter-value-field.vue';
import InteractionHandledByFilterPreview from './interaction-handled-by/interaction-handled-by-filter-value-preview.vue';
import InteractionStatusFilter from './interaction-status/interaction-status-filter-value-field.vue';
import InteractionStatusFilterPreview from './interaction-status/interaction-status-filter-value-preview.vue';
import InteractionTypeFilter from './interaction-type/interaction-type-filter-value-field.vue';
import InteractionTypeFilterPreview from './interaction-type/interaction-type-filter-value-preview.vue';
import { createModifiedByFilterConfig } from './modified-by';
import ModifiedByFilter from './modified-by/modified-by-filter-value-field.vue';
import ModifiedByFilterPreview from './modified-by/modified-by-filter-value-preview.vue';
import { createObjectFilterConfig } from './object';
import ObjectFilter from './object/object-filter-value-field.vue';
import ObjectFilterPreview from './object/object-filter-value-preview.vue';
import { createQueueFilterConfig } from './queue';
import QueueFilter from './queue/queue-filter-value-field.vue';
import QueueFilterPreview from './queue/queue-filter-value-preview.vue';
import QueuePeriodFilter from './queue-period/queue-period-filter-value-field.vue';
import QueuePeriodFilterPreview from './queue-period/queue-period-filter-value-preview.vue';
import QueueTypeFilter from './queue-type/queue-type-filter-value-field.vue';
import QueueTypeFilterPreview from './queue-type/queue-type-filter-value-preview.vue';
import { createRatedByFilterConfig } from './rated-by';
import RatedByFilter from './rated-by/rated-by-filter-value-field.vue';
import RatedByFilterPreview from './rated-by/rated-by-filter-value-preview.vue';
import RatingFromToFilter from './rating/rating-from-to-filter-value-field.vue';
import RatingFromToFilterPreview from './rating/rating-from-to-filter-value-preview.vue';
import { createRegionFilterConfig } from './region';
import RegionFilter from './region/region-filter-value-field.vue';
import RegionFilterPreview from './region/region-filter-value-preview.vue';
import ScoreFilter from './score/score-from-to-filter-value-field.vue';
import ScoreFilterPreview from './score/score-from-to-filter-value-preview.vue';
import { createScorecardFilterConfig } from './scorecard';
import ScorecardFilter from './scorecard/scorecard-filter-value-field.vue';
import ScorecardFilterPreview from './scorecard/scorecard-filter-value-preview.vue';
import { createSkillFilterConfig } from './skill';
import SkillFilter from './skill/skill-filter-value-field.vue';
import SkillFilterPreview from './skill/skill-filter-value-preview.vue';
import { createSkippedByFilterConfig } from './skipped-by';
import SkippedByFilter from './skipped-by/skipped-by-filter-value-field.vue';
import SkippedByFilterPreview from './skipped-by/skipped-by-filter-value-preview.vue';
import StopCauseFilter from './stop-cause/stop-cause-filter-value-field.vue';
import StopCauseFilterPreview from './stop-cause/stop-cause-filter-value-preview.vue';
import { createSupervisorFilterConfig } from './supervisor';
import SupervisorFilter from './supervisor/supervisor-filter-value-field.vue';
import SupervisorFilterPreview from './supervisor/supervisor-filter-value-preview.vue';
import TagFilter from './tag/tag-filter-value-field.vue';
import TagFilterPreview from './tag/tag-filter-value-preview.vue';
import { createQueueTagsFilterConfig } from './tags';
import TagsFilter from './tags/tags-filter-value-field.vue';
import TagsFilterPreview from './tags/tags-filter-value-preview.vue';
import TalkDurationFilter from './talk-duration/talk-duration-filter-value-field.vue';
import TalkDurationFilterPreview from './talk-duration/talk-duration-filter-value-preview.vue';
import { createTeamFilterConfig } from './team';
import TeamFilter from './team/team-filter-value-field.vue';
import TeamFilterPreview from './team/team-filter-value-preview.vue';
import TotalDurationFilter from './total-duration/total-duration-filter-value-field.vue';
import TotalDurationFilterPreview from './total-duration/total-duration-filter-value-preview.vue';
import TriggerJobStateFilter from './trigger-job-state/trigger-job-state-filter-value-field.vue';
import TriggerJobStateFilterPreview from './trigger-job-state/trigger-job-state-filter-value-preview.vue';
import { createUserFilterConfig } from './user';
import UserFilter from './user/user-filter-value-field.vue';
import UserFilterPreview from './user/user-filter-value-preview.vue';
import UserStatusFilter from './user-status/user-status-filter-value-field.vue';
import UserStatusFilterPreview from './user-status/user-status-filter-value-preview.vue';
import UtilizationProgressFilter from './utilization-progress/utilization-progress-filter-value-field.vue';
import UtilizationProgressFilterPreview from './utilization-progress/utilization-progress-filter-value-preview.vue';
import VariableFilter from './variable/variable-filter-value-field.vue';
import VariableFilterPreview from './variable/variable-filter-value-preview.vue';

export {
	ActionFilter,
	ActionFilterPreview,
	AgentFilter,
	AgentFilterPreview,
	AgentStatusFilter,
	AgentStatusFilterPreview,
	AmdResultFilter,
	AmdResultFilterPreview,
	AuditorFilter,
	AuditorFilterPreview,
	BucketFilter,
	BucketFilterPreview,
	CallDirectionFilterValueField,
	CallDirectionFilterValuePreview,
	CallReportingResultFilter,
	CallReportingResultFilterPreview,
	CaseActualReactionTimeFilterValueField,
	CaseActualReactionTimeFilterValuePreview,
	CaseActualResolutionTimeFilterValueField,
	CaseActualResolutionTimeFilterValuePreview,
	CaseAuthorFilterValueField,
	CaseAuthorFilterValuePreview,
	CaseCloseReasonGroupsFilterValueField,
	CaseCloseReasonGroupsFilterValuePreview,
	CaseImpactedFilterValueField,
	CaseImpactedFilterValuePreview,
	CasePriorityFilterValueField,
	CasePriorityFilterValuePreview,
	CaseReactionTimeFilterValueField,
	CaseReactionTimeFilterValuePreview,
	CaseReporterFilterValueField,
	CaseReporterFilterValuePreview,
	CaseResolutionTimeFilterValueField,
	CaseResolutionTimeFilterValuePreview,
	CaseServiceFilterValueField,
	CaseServiceFilterValuePreview,
	CaseSlaConditionFilterValueField,
	CaseSlaConditionFilterValuePreview,
	CaseSlaFilterValueField,
	CaseSlaFilterValuePreview,
	CaseSourceFilterValueField,
	CaseSourceFilterValuePreview,
	CaseStatusFilterValueField,
	CaseStatusFilterValuePreview,
	ContactFilter,
	ContactFilterPreview,
	ContactGroupFilter,
	ContactGroupFilterPreview,
	ContactLabelFilter,
	ContactLabelFilterPreview,
	ContactOwnerFilter,
	ContactOwnerFilterPreview,
	DateTimeOptionsFilterValueField,
	FlowTypeFilter,
	FlowTypeFilterPreview,
	GatewayFilter,
	GatewayFilterPreview,
	GranteeFilter,
	GranteeFilterPreview,
	HangupCauseFilterValueField,
	HangupCauseFilterValuePreview,
	HasAttachmentFilter,
	HasAttachmentFilterPreview,
	HasFileFilter,
	HasFileFilterPreview,
	HasRatingFilterValueField,
	HasRatingFilterValuePreview,
	HasTranscriptionFilter,
	HasTranscriptionFilterPreview,
	HasUserFilter,
	HasUserFilterPreview,
	InteractionHandledByFilter,
	InteractionHandledByFilterPreview,
	InteractionStatusFilter,
	InteractionStatusFilterPreview,
	InteractionTypeFilter,
	InteractionTypeFilterPreview,
	ModifiedByFilter,
	ModifiedByFilterPreview,
	ObjectFilter,
	ObjectFilterPreview,
	QueueFilter,
	QueueFilterPreview,
	QueuePeriodFilter,
	QueuePeriodFilterPreview,
	QueueTypeFilter,
	QueueTypeFilterPreview,
	RatedByFilter,
	RatedByFilterPreview,
	RatingFromToFilter,
	RatingFromToFilterPreview,
	RegionFilter,
	RegionFilterPreview,
	ScorecardFilter,
	ScorecardFilterPreview,
	ScoreFilter,
	ScoreFilterPreview,
	SkillFilter,
	SkillFilterPreview,
	SkippedByFilter,
	SkippedByFilterPreview,
	StopCauseFilter,
	StopCauseFilterPreview,
	SupervisorFilter,
	SupervisorFilterPreview,
	TagFilter,
	TagFilterPreview,
	TagsFilter,
	TagsFilterPreview,
	TalkDurationFilter,
	TalkDurationFilterPreview,
	TeamFilter,
	TeamFilterPreview,
	TotalDurationFilter,
	TotalDurationFilterPreview,
	TriggerJobStateFilter,
	TriggerJobStateFilterPreview,
	UserFilter,
	UserFilterPreview,
	UserStatusFilter,
	UserStatusFilterPreview,
	UtilizationProgressFilter,
	UtilizationProgressFilterPreview,
	VariableFilter,
	VariableFilterPreview,
};

export const FilterOptionToValueComponentMap: Record<FilterOption, Component> =
	{
		[FilterOption.Agent]: AgentFilter,
		[FilterOption.AgentStatus]: AgentStatusFilter,
		[FilterOption.UtilizationProgress]: UtilizationProgressFilter,
		[FilterOption.Skill]: SkillFilter,
		[FilterOption.Region]: RegionFilter,
		[FilterOption.Auditor]: AuditorFilter,
		[FilterOption.Supervisor]: SupervisorFilter,
		[FilterOption.AmdResult]: AmdResultFilter,
		[FilterOption.Contact]: ContactFilter,
		[FilterOption.CallDirection]: CallDirectionFilterValueField,
		[FilterOption.Rated]: HasRatingFilterValueField,
		[FilterOption.Gateway]: GatewayFilter,
		[FilterOption.Grantee]: GranteeFilter,
		[FilterOption.HangupCause]: HangupCauseFilterValueField,
		[FilterOption.Queue]: QueueFilter,
		[FilterOption.QueueType]: QueueTypeFilter,
		[FilterOption.InteractionType]: InteractionTypeFilter,
		[FilterOption.InteractionStatus]: InteractionStatusFilter,
		[FilterOption.InteractionHandledBy]: InteractionHandledByFilter,
		[FilterOption.SkippedBy]: SkippedByFilter,
		[FilterOption.Scorecard]: ScorecardFilter,
		[FilterOption.DueDate]: DateTimeOptionsFilterValueField,
		[FilterOption.RatedAt]: DateTimeOptionsFilterValueField,
		[FilterOption.SkippedAt]: DateTimeOptionsFilterValueField,
		[FilterOption.Messages]: RatingFromToFilter,
		[FilterOption.FirstResponse]: TalkDurationFilter,
		[FilterOption.FlowType]: FlowTypeFilter,
		[FilterOption.QueuePeriod]: QueuePeriodFilter,
		[FilterOption.RatedBy]: RatedByFilter,
		[FilterOption.HasFile]: HasFileFilter,
		[FilterOption.Score]: ScoreFilter,
		[FilterOption.Tag]: TagFilter,
		[FilterOption.QueueTags]: TagsFilter,
		[FilterOption.TalkDuration]: TalkDurationFilter,
		[FilterOption.Team]: TeamFilter,
		[FilterOption.TotalDuration]: TotalDurationFilter,
		[FilterOption.HasTranscription]: HasTranscriptionFilter,
		[FilterOption.HasUser]: HasUserFilter,
		[FilterOption.User]: UserFilter,
		[FilterOption.ModifiedBy]: ModifiedByFilter,
		[FilterOption.Variable]: VariableFilter,
		[FilterOption.CreatedAt]: DateTimeOptionsFilterValueField,
		[FilterOption.JoinedAt]: DateTimeOptionsFilterValueField,
		[FilterOption.LeavingAt]: DateTimeOptionsFilterValueField,
		[FilterOption.OfferingAt]: DateTimeOptionsFilterValueField,
		[FilterOption.StartedAt]: DateTimeOptionsFilterValueField,
		[FilterOption.Bucket]: BucketFilter,
		[FilterOption.StopCause]: StopCauseFilter,
		[FilterOption.MemberPriority]: RatingFromToFilter,
		[FilterOption.MemberAttempts]: RatingFromToFilter,
		[FilterOption.AttemptDuration]: RatingFromToFilter,
		[FilterOption.MemberName]: StringFilterValueField,
		[FilterOption.MemberDestination]: StringFilterValueField,
		[FilterOption.CallReportingResult]: CallReportingResultFilter,
		[FilterOption.TriggerJobState]: TriggerJobStateFilter,
		[FilterOption.UserStatus]: UserStatusFilter,
		[FilterOption.Action]: ActionFilter,
		[FilterOption.Object]: ObjectFilter,
		[FilterOption.CaseStatus]: CaseStatusFilterValueField,
		[FilterOption.CaseSource]: CaseSourceFilterValueField,
		[FilterOption.CaseService]: CaseServiceFilterValueField,
		[FilterOption.CaseAuthor]: CaseAuthorFilterValueField,
		[FilterOption.CaseReporter]: CaseReporterFilterValueField,
		[FilterOption.CaseImpacted]: CaseImpactedFilterValueField,
		[FilterOption.CasePriority]: CasePriorityFilterValueField,
		[FilterOption.CaseCloseReasonGroups]: CaseCloseReasonGroupsFilterValueField,
		[FilterOption.Rating]: RatingFromToFilter,
		[FilterOption.CaseSla]: CaseSlaFilterValueField,
		[FilterOption.CaseSlaCondition]: CaseSlaConditionFilterValueField,
		[FilterOption.CaseReactionTime]: CaseReactionTimeFilterValueField,
		[FilterOption.CaseResolutionTime]: CaseResolutionTimeFilterValueField,
		[FilterOption.CaseActualReactionTime]:
			CaseActualReactionTimeFilterValueField,
		[FilterOption.CaseActualResolutionTime]:
			CaseActualResolutionTimeFilterValueField,
		[FilterOption.HasAttachment]: HasAttachmentFilter,
	};

export const FilterOptionToPreviewComponentMap: Record<
	FilterOption,
	Component
> = {
	[FilterOption.CreatedAt]: DateTimeOptionsFilterValuePreview,
	[FilterOption.JoinedAt]: DateTimeOptionsFilterValuePreview,
	[FilterOption.LeavingAt]: DateTimeOptionsFilterValuePreview,
	[FilterOption.OfferingAt]: DateTimeOptionsFilterValuePreview,
	[FilterOption.StartedAt]: DateTimeOptionsFilterValuePreview,
	[FilterOption.Bucket]: BucketFilterPreview,
	[FilterOption.StopCause]: StopCauseFilterPreview,
	[FilterOption.MemberPriority]: RatingFromToFilterPreview,
	[FilterOption.MemberAttempts]: RatingFromToFilterPreview,
	[FilterOption.AttemptDuration]: RatingFromToFilterPreview,
	[FilterOption.MemberName]: StringFilterValuePreview,
	[FilterOption.MemberDestination]: StringFilterValuePreview,
	[FilterOption.CallReportingResult]: CallReportingResultFilterPreview,
	[FilterOption.TriggerJobState]: TriggerJobStateFilterPreview,
	[FilterOption.UserStatus]: UserStatusFilterPreview,
	[FilterOption.Action]: ActionFilterPreview,
	[FilterOption.Object]: ObjectFilterPreview,
	[FilterOption.Agent]: AgentFilterPreview,
	[FilterOption.Region]: RegionFilterPreview,
	[FilterOption.UtilizationProgress]: UtilizationProgressFilterPreview,
	[FilterOption.Auditor]: AuditorFilterPreview,
	[FilterOption.Supervisor]: SupervisorFilterPreview,
	[FilterOption.Skill]: SkillFilterPreview,
	[FilterOption.AgentStatus]: AgentStatusFilterPreview,
	[FilterOption.AmdResult]: AmdResultFilterPreview,
	[FilterOption.Contact]: ContactFilterPreview,
	[FilterOption.CallDirection]: CallDirectionFilterValuePreview,
	[FilterOption.Rated]: HasRatingFilterValuePreview,
	[FilterOption.Gateway]: GatewayFilterPreview,
	[FilterOption.Grantee]: GranteeFilterPreview,
	[FilterOption.HangupCause]: HangupCauseFilterValuePreview,
	[FilterOption.Queue]: QueueFilterPreview,
	[FilterOption.QueueType]: QueueTypeFilterPreview,
	[FilterOption.InteractionType]: InteractionTypeFilterPreview,
	[FilterOption.InteractionStatus]: InteractionStatusFilterPreview,
	[FilterOption.InteractionHandledBy]: InteractionHandledByFilterPreview,
	[FilterOption.SkippedBy]: SkippedByFilterPreview,
	[FilterOption.Scorecard]: ScorecardFilterPreview,
	[FilterOption.DueDate]: DateTimeOptionsFilterValuePreview,
	[FilterOption.RatedAt]: DateTimeOptionsFilterValuePreview,
	[FilterOption.SkippedAt]: DateTimeOptionsFilterValuePreview,
	[FilterOption.Messages]: RatingFromToFilterPreview,
	[FilterOption.FirstResponse]: TalkDurationFilterPreview,
	[FilterOption.FlowType]: FlowTypeFilterPreview,
	[FilterOption.QueuePeriod]: QueuePeriodFilterPreview,
	[FilterOption.RatedBy]: RatedByFilterPreview,
	[FilterOption.HasFile]: HasFileFilterPreview,
	[FilterOption.Score]: ScoreFilterPreview,
	[FilterOption.Tag]: TagFilterPreview,
	[FilterOption.QueueTags]: TagsFilterPreview,
	[FilterOption.TalkDuration]: TalkDurationFilterPreview,
	[FilterOption.Team]: TeamFilterPreview,
	[FilterOption.TotalDuration]: TotalDurationFilterPreview,
	[FilterOption.HasTranscription]: HasTranscriptionFilterPreview,
	[FilterOption.HasUser]: HasUserFilterPreview,
	[FilterOption.User]: UserFilterPreview,
	[FilterOption.ModifiedBy]: ModifiedByFilterPreview,
	[FilterOption.Variable]: VariableFilterPreview,
	[FilterOption.CaseStatus]: CaseStatusFilterValuePreview,
	[FilterOption.CaseSource]: CaseSourceFilterValuePreview,
	[FilterOption.CaseService]: CaseServiceFilterValuePreview,
	[FilterOption.CaseAuthor]: CaseAuthorFilterValuePreview,
	[FilterOption.CaseReporter]: CaseReporterFilterValuePreview,
	[FilterOption.CaseImpacted]: CaseImpactedFilterValuePreview,
	[FilterOption.CasePriority]: CasePriorityFilterValuePreview,
	[FilterOption.CaseCloseReasonGroups]: CaseCloseReasonGroupsFilterValuePreview,
	[FilterOption.Rating]: RatingFromToFilterPreview,
	[FilterOption.CaseSla]: CaseSlaFilterValuePreview,
	[FilterOption.CaseSlaCondition]: CaseSlaConditionFilterValuePreview,
	[FilterOption.CaseReactionTime]: CaseReactionTimeFilterValuePreview,
	[FilterOption.CaseResolutionTime]: CaseResolutionTimeFilterValuePreview,
	[FilterOption.CaseActualReactionTime]:
		CaseActualReactionTimeFilterValuePreview,
	[FilterOption.CaseActualResolutionTime]:
		CaseActualResolutionTimeFilterValuePreview,
	[FilterOption.HasAttachment]: HasAttachmentFilterPreview,
};

export const FilterOptionToFilterConfigCreatorMap = {
	[FilterOption.Agent]: createAgentFilterConfig,
	[FilterOption.Auditor]: createAuditorFilterConfig,
	[FilterOption.Bucket]: createBucketFilterConfig,
	[FilterOption.CaseAssignee]: createCaseAssigneeFilterConfig,
	[FilterOption.CaseAuthor]: createCaseAuthorFilterConfig,
	[FilterOption.CaseCloseReasonGroups]: createCaseCloseReasonGroupsFilterConfig,
	[FilterOption.CaseImpacted]: createCaseImpactedFilterConfig,
	[FilterOption.CasePriority]: createCasePriorityFilterConfig,
	[FilterOption.CaseReporter]: createCaseReporterFilterConfig,
	[FilterOption.CaseService]: createCaseServiceFilterConfig,
	[FilterOption.CaseSla]: createCaseSlaFilterConfig,
	[FilterOption.CaseSlaCondition]: createCaseSlaConditionFilterConfig,
	[FilterOption.CaseSource]: createCaseSourceFilterConfig,
	[FilterOption.CaseStatus]: createCaseStatusFilterConfig,
	[FilterOption.Object]: createObjectFilterConfig,
	[FilterOption.Contact]: createContactFilterConfig,
	[FilterOption.ContactGroup]: createContactGroupFilterConfig,
	[FilterOption.ContactLabel]: createContactLabelFilterConfig,
	[FilterOption.ContactOwner]: createContactOwnerFilterConfig,
	[FilterOption.Gateway]: createGatewayFilterConfig,
	[FilterOption.Grantee]: createGranteeFilterConfig,
	[FilterOption.Queue]: createQueueFilterConfig,
	[FilterOption.QueueTags]: createQueueTagsFilterConfig,
	[FilterOption.RatedBy]: createRatedByFilterConfig,
	[FilterOption.Region]: createRegionFilterConfig,
	[FilterOption.Scorecard]: createScorecardFilterConfig,
	[FilterOption.Skill]: createSkillFilterConfig,
	[FilterOption.SkippedBy]: createSkippedByFilterConfig,
	[FilterOption.Supervisor]: createSupervisorFilterConfig,
	[FilterOption.Team]: createTeamFilterConfig,
	[FilterOption.User]: createUserFilterConfig,
	[FilterOption.ModifiedBy]: createModifiedByFilterConfig,
};
