import { z } from 'zod/v4';

/**
 * @description
 * only depth=1 fields will be returned
 * */
export const getShallowFieldsToSendFromZodSchema = (
	schema: z.ZodObject | z.ZodDefault<z.ZodObject>,
): string[] => {
	/**
	 * @author r.zatirskyi
	 * Previously, orval (v8.4.1) ignored `default` values and generated plain `ZodObject`.
	 * Now schemas are wrapped with `.default(...)`, which transforms
	 * `sechema` from `ZodObject` into `ZodDefault<ZodObject>`.
	 */
	const objectSchema =
		schema instanceof z.ZodDefault ? schema.unwrap() : schema;
	return objectSchema.keyof().options;
};

/*
  copy-pasted and renamed
  from https://github.com/colinhacks/zod/discussions/2134#discussioncomment-5194111
 */

// get zod object keys recursively
export const getFieldsToSendFromZodSchema = (
	schema: z.core.$ZodType,
): string[] => {
	// make sure schema is not null or undefined
	if (schema === null || schema === undefined) return [];
	// check if schema is nullable or optional
	if (schema instanceof z.ZodNullable || schema instanceof z.ZodOptional)
		return getFieldsToSendFromZodSchema(schema.unwrap());
	// check if schema is an array
	if (schema instanceof z.ZodArray)
		return getFieldsToSendFromZodSchema(schema.element);
	// check if schema is an object
	if (schema instanceof z.ZodObject) {
		// get key/value pairs from schema
		const entries = Object.entries(schema.shape);
		// loop through key/value pairs
		return entries.flatMap(([key, value]) => {
			// get nested keys
			const nested =
				value instanceof z.ZodType
					? getFieldsToSendFromZodSchema(value).map(
							(subKey) => `${key}.${subKey}`,
						)
					: [];
			// return nested keys
			return nested.length ? nested : key;
		});
	}
	// return empty array
	return [];
};

/**
 * @author @dlohvinov
 * @description
 * Get default value for schema. Could be anything: object with default fields values, or primitive.
 */
export const getDefaultsFromZodSchema = (
	schema: z.ZodType,
	value?: unknown,
): unknown => {
	const result = schema.safeParse(value);
	if (result.success) return result.data;
	if (!(schema instanceof z.ZodObject)) return value;

	// the value is invalid (e.g. a new card with empty required fields),
	// so take each field's own default and keep what is already filled in
	const defaults: Record<string, unknown> = {};
	for (const [key, fieldSchema] of Object.entries(schema.shape)) {
		const fieldResult = (fieldSchema as z.ZodType).safeParse(undefined);
		if (fieldResult.success && fieldResult.data !== undefined) {
			defaults[key] = fieldResult.data;
		}
	}
	return {
		...defaults,
		...(value as object),
	};
};
