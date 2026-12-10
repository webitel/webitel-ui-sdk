/**
 * [Claude] the users/agents lookups return only active users by default.
 * Filters over existing records (history, logs, cases) must offer deactivated
 * users too, and resolve saved values to names, so they ask for any status.
 */
export const withAnyUserStatus =
	<Params extends Record<string, unknown>, Rest extends unknown[], Result>(
		search: (params: Params, ...rest: Rest) => Result,
	) =>
	(params: Params, ...rest: Rest): Result =>
		search(
			{
				...params,
				any: true,
			},
			...rest,
		);
