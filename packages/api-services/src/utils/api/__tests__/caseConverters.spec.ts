import { describe, expect, it } from 'vitest';

import camelToSnakeTransformer from '../../../api/transformers/camelToSnake/camelToSnake.transformer';
import snakeToCamelTransformer from '../../../api/transformers/snakeToCamel/snakeToCamel.transformer';
import { objCamelToSnake, objSnakeToCamel } from '../caseConverters';

describe('reserved keys', () => {
	it.each([
		'__proto__',
		'constructor',
		'prototype',
	])('leaves out %s', (key) => {
		const source = JSON.parse(`{"${key}":{"is_admin":true},"user_id":1}`);

		for (const result of [
			objSnakeToCamel(source),
			objSnakeToCamel(source, [
				key,
			]),
			objCamelToSnake(source),
		]) {
			expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
			expect(Object.keys(result)).toHaveLength(1);
			expect(result.isAdmin).toBeUndefined();
		}
	});
});

describe('objSnakeToCamel, default behavior', () => {
	it('converts keys at every depth, through arrays', () => {
		expect(
			objSnakeToCamel({
				thread_id: 't',
				last_msg: {
					created_at: '1',
				},
				items: [
					{
						file_id: 'f',
					},
				],
			}),
		).toEqual({
			threadId: 't',
			lastMsg: {
				createdAt: '1',
			},
			items: [
				{
					fileId: 'f',
				},
			],
		});
	});

	it('converts string items of arrays too', () => {
		expect(
			objSnakeToCamel({
				tags: [
					'vip_customer',
				],
			}),
		).toEqual({
			tags: [
				'vipCustomer',
			],
		});
	});

	it('copies skipKeys as-is, wherever the key is', () => {
		expect(
			objSnakeToCamel(
				{
					custom: {
						my_field: 1,
					},
					nested: {
						custom: {
							my_field: 2,
						},
					},
				},
				[
					'custom',
				],
			),
		).toEqual({
			custom: {
				my_field: 1,
			},
			nested: {
				custom: {
					my_field: 2,
				},
			},
		});
	});

	it('leaves the second of two single-letter segments: a_b_c becomes aB_c', () => {
		expect(
			objSnakeToCamel({
				a_b_c: 1,
			}),
		).toEqual({
			aB_c: 1,
		});
	});
});

describe('objCamelToSnake, default behavior', () => {
	it('converts keys and string items of arrays', () => {
		expect(
			objCamelToSnake({
				sortBy: 'createdAt',
				fields: [
					'createdAt',
					'lastMsg',
				],
			}),
		).toEqual({
			sort_by: 'createdAt',
			fields: [
				'created_at',
				'last_msg',
			],
		});
	});
});

describe('case conversion options', () => {
	it('takes skipKeys from an options object too', () => {
		expect(
			objSnakeToCamel(
				{
					custom: {
						my_field: 1,
					},
				},
				{
					skipKeys: [
						'custom',
					],
				},
			),
		).toEqual({
			custom: {
				my_field: 1,
			},
		});
	});

	it('convertArrayValues: false converts keys only', () => {
		expect(
			objSnakeToCamel(
				{
					tags: [
						'vip_customer',
					],
					items: [
						{
							file_id: 'f',
						},
					],
				},
				{
					convertArrayValues: false,
				},
			),
		).toEqual({
			tags: [
				'vip_customer',
			],
			items: [
				{
					fileId: 'f',
				},
			],
		});
	});

	it('convertArrayValues: [keys] converts string items only under those keys', () => {
		expect(
			objCamelToSnake(
				{
					fields: [
						'createdAt',
					],
					tags: [
						'vipCustomer',
					],
					nested: {
						fields: [
							'lastMsg',
						],
					},
				},
				{
					convertArrayValues: [
						'fields',
					],
				},
			),
		).toEqual({
			fields: [
				'created_at',
			],
			tags: [
				'vipCustomer',
			],
			nested: {
				fields: [
					'last_msg',
				],
			},
		});
	});

	it('stopPaths copies the value at that path as-is, and only there', () => {
		expect(
			objSnakeToCamel(
				{
					variable_set_event: {
						set_at: '1',
						variables: {
							customer_name: {
								set_by: 'u',
							},
						},
					},
					message_event: {
						variables: {
							order_id: 1,
						},
					},
				},
				{
					stopPaths: [
						'variable_set_event.variables',
					],
				},
			),
		).toEqual({
			variableSetEvent: {
				setAt: '1',
				variables: {
					customer_name: {
						set_by: 'u',
					},
				},
			},
			messageEvent: {
				variables: {
					orderId: 1,
				},
			},
		});
	});

	it('stopPaths do not count array indices', () => {
		expect(
			objSnakeToCamel(
				{
					items: [
						{
							raw_data: {
								some_key: 1,
							},
						},
					],
				},
				{
					stopPaths: [
						'items.raw_data',
					],
				},
			),
		).toEqual({
			items: [
				{
					rawData: {
						some_key: 1,
					},
				},
			],
		});
	});

	it('strictSegments converts every segment: a_b_c becomes aBC', () => {
		expect(
			objSnakeToCamel(
				{
					a_b_c: 1,
					thread_id: 't',
				},
				{
					strictSegments: true,
				},
			),
		).toEqual({
			aBC: 1,
			threadId: 't',
		});
	});
});

describe('snakeToCamel / camelToSnake transformers', () => {
	it('keep the skipKeys array form', () => {
		expect(
			snakeToCamelTransformer([
				'custom',
			])({
				custom: {
					my_field: 1,
				},
				thread_id: 't',
			}),
		).toEqual({
			custom: {
				my_field: 1,
			},
			threadId: 't',
		});
	});

	it('pass options through', () => {
		expect(
			snakeToCamelTransformer({
				convertArrayValues: false,
			})({
				tags: [
					'vip_customer',
				],
			}),
		).toEqual({
			tags: [
				'vip_customer',
			],
		});
		expect(
			camelToSnakeTransformer({
				convertArrayValues: [
					'fields',
				],
			})({
				fields: [
					'createdAt',
				],
				tags: [
					'vipCustomer',
				],
			}),
		).toEqual({
			fields: [
				'created_at',
			],
			tags: [
				'vipCustomer',
			],
		});
	});
});
