import type { EngineAuditRate } from '@webitel/api-services/gen/models';
import { getShallowFieldsToSendFromZodSchema } from '@webitel/api-services/gen/utils';
import {
	CreateAuditFormRateBody,
	getAuditFormService,
	UpdateAuditRateBody,
} from '../../../gen-wire';
import {
	applyTransform,
	camelToSnake,
	notify,
	sanitizeToWire,
	snakeToCamel,
} from '../../transformers';
import { auditFormQuestionsResponseHandler } from './auditForms';

/**
 * Answers carry no timestamp of their own; the rate's is the one the UI shows.
 */
const fillAnswersCreatedAtFromRate = (rate: EngineAuditRate) => ({
	...rate,
	answers: (rate.answers ?? []).map((answer) => ({
		...answer,
		createdAt: rate.createdAt,
	})),
});

const responseTransformers = [
	snakeToCamel(),
	auditFormQuestionsResponseHandler,
	fillAnswersCreatedAtFromRate,
];

const toRateId = (rateId: EngineAuditRate['id']) => {
	const id = Number(rateId);
	if (!Number.isSafeInteger(id) || id <= 0) {
		throw new Error('Audit rate id must be a positive integer');
	}
	return String(id);
};

const getAuditRate = async (rateId: EngineAuditRate['id']) => {
	const id = toRateId(rateId);

	try {
		const response = await getAuditFormService().readAuditRate(id);
		return applyTransform(response.data, responseTransformers);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const addAuditRate = async (itemInstance: EngineAuditRate) => {
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(
		CreateAuditFormRateBody,
	);

	const item = applyTransform(itemInstance, [
		sanitizeToWire(fieldsToSend),
		camelToSnake(),
	]);
	try {
		const response = await getAuditFormService().createAuditFormRate(item);
		return applyTransform(response.data, responseTransformers);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const updateAuditRate = async ({
	itemId,
	itemInstance,
}: {
	itemId: EngineAuditRate['id'];
	itemInstance: EngineAuditRate;
}) => {
	const id = toRateId(itemId);
	const fieldsToSend = getShallowFieldsToSendFromZodSchema(UpdateAuditRateBody);

	const item = applyTransform(itemInstance, [
		sanitizeToWire(fieldsToSend),
		camelToSnake(),
	]);
	try {
		const response = await getAuditFormService().updateAuditRate(id, item);
		return applyTransform(response.data, responseTransformers);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

const deleteAuditRate = async (rateId: EngineAuditRate['id']) => {
	const id = toRateId(rateId);

	try {
		await getAuditFormService().deleteAuditRate(id);
	} catch (err) {
		throw applyTransform(err, [
			notify,
		]);
	}
};

export const AuditRatesAPI = {
	get: getAuditRate,
	add: addAuditRate,
	update: updateAuditRate,
	delete: deleteAuditRate,
};
