import type { z } from 'zod';

/**
 * Maps every key of T to a ZodType, suitable for use as a `z.object<ZodShape<T>>()` generic.
 * Ensures the schema covers all fields of T without importing from generated code.
 */
export type ZodShape<T> = {
	[K in keyof T]?: z.ZodType;
};

/**
 * [Claude] The part of a regle field status that the form fields read. Kept structural so a
 * `@regle/schemas` status fits as well as a `@regle/core` one: the schema statuses lack core-only
 * members ($rules, $output, ...) and so do not match `SuperCompatibleRegleFieldStatus`.
 * $errors is a string[] on a field and a { $self, $each } tree on a collection.
 */
export type RegleFieldValidation = {
	readonly $error: boolean;
	readonly $errors: unknown;
};
