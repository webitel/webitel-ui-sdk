import { describe, expect, it } from 'vitest';

import { participantName, resolveSystemNotice } from '../resolveSystemNotice';
import { client, colleague, message, operator, thread } from './fixtures';

describe('resolveSystemNotice', () => {
	it('maps a known type to its text and tone', () => {
		const notice = resolveSystemNotice(
			message({
				sender: operator,
				system: {
					type: 'transferred',
				},
			}),
			thread(),
		);
		expect(notice).toMatchObject({
			textKey: 'systemNotice.transferred',
			tone: 'neutral',
		});
		expect(notice.actor?.id).toBe(operator.id);
	});

	it('colours start positive and end negative', () => {
		expect(
			resolveSystemNotice(
				message({
					system: {
						type: 'thread_started',
					},
				}),
				thread(),
			).tone,
		).toBe('positive');
		expect(
			resolveSystemNotice(
				message({
					system: {
						type: 'thread_closed',
					},
				}),
				thread(),
			).tone,
		).toBe('negative');
	});

	it('prefers the actor named in metadata over the sender', () => {
		const t = thread({
			members: [
				operator,
				colleague,
				client,
			],
		});
		const notice = resolveSystemNotice(
			message({
				sender: operator,
				system: {
					type: 'member_added',
					metadata: {
						newMemberId: colleague.id,
					},
				},
			}),
			t,
		);
		expect(notice.actor?.id).toBe(colleague.id);
	});

	it('reads the joined / removed member from the chat-web-sdk metadata keys', () => {
		const t = thread({
			members: [
				operator,
				colleague,
				client,
			],
		});
		const joined = resolveSystemNotice(
			message({
				sender: operator,
				system: {
					type: 'member_added',
					metadata: {
						newMemberId: colleague.id,
					},
				},
			}),
			t,
		);
		const removed = resolveSystemNotice(
			message({
				sender: operator,
				system: {
					type: 'member_removed',
					metadata: {
						removedMemberId: colleague.id,
					},
				},
			}),
			t,
		);
		expect(joined.actor?.id).toBe(colleague.id);
		expect(removed.actor?.id).toBe(colleague.id);
	});

	it('reads snake_case metadata as the SDK sends it', () => {
		const t = thread({
			members: [
				operator,
				colleague,
				client,
			],
		});
		const joined = resolveSystemNotice(
			message({
				sender: operator,
				system: {
					type: 'member_added',
					metadata: {
						new_member_id: colleague.id,
					},
				},
			}),
			t,
		);
		const removed = resolveSystemNotice(
			message({
				sender: operator,
				system: {
					type: 'member_removed',
					metadata: {
						removed_member_id: colleague.id,
					},
				},
			}),
			t,
		);
		expect(joined.actor?.id).toBe(colleague.id);
		expect(removed.actor?.id).toBe(colleague.id);
	});

	it('names the member who took a transferred thread over, not the one who handed it over', () => {
		const notice = resolveSystemNotice(
			message({
				sender: operator,
				system: {
					type: 'transferred',
					metadata: {
						new_member_id: colleague.id,
						transferred_member_id: operator.id,
					},
				},
			}),
			thread({
				members: [
					operator,
					colleague,
					client,
				],
			}),
		);
		expect(notice.actor?.id).toBe(colleague.id);
	});

	it('does not credit the sender with a member the metadata names but the thread no longer lists', () => {
		const notice = resolveSystemNotice(
			message({
				sender: operator,
				system: {
					type: 'member_removed',
					metadata: {
						removed_member_id: colleague.id,
					},
				},
			}),
			thread({
				members: [
					operator,
					client,
				],
			}),
		);
		expect(notice.actor).toBeUndefined();
	});

	it('keeps the sender when they are the member the metadata names (left on their own)', () => {
		const notice = resolveSystemNotice(
			message({
				sender: colleague,
				system: {
					type: 'member_removed',
					metadata: {
						removed_member_id: colleague.id,
					},
				},
			}),
			thread({
				members: [
					operator,
					client,
				],
			}),
		);
		expect(notice.actor?.id).toBe(colleague.id);
	});

	it('ignores metadata keys the backend does not write', () => {
		const notice = resolveSystemNotice(
			message({
				sender: operator,
				system: {
					type: 'member_added',
					metadata: {
						actor_id: colleague.id,
						memberId: colleague.id,
					},
				},
			}),
			thread({
				members: [
					operator,
					colleague,
					client,
				],
			}),
		);
		expect(notice.actor?.id).toBe(operator.id);
	});

	it('falls back to the backend text for an unknown type', () => {
		const notice = resolveSystemNotice(
			message({
				body: 'Custom event',
				system: {
					type: 'something_new',
				},
			}),
			thread(),
		);
		expect(notice).toMatchObject({
			textKey: null,
			fallbackText: 'Custom event',
			tone: 'neutral',
		});
	});

	it('falls back to the generic text when an unknown type has no body', () => {
		const notice = resolveSystemNotice(
			message({
				body: undefined,
				system: {
					type: 'something_new',
				},
			}),
			thread(),
		);
		expect(notice).toMatchObject({
			textKey: 'systemNotice.unknown',
			fallbackText: null,
		});
	});

	// Review Focus #5
	it('keeps the name of an actor who already left the thread', () => {
		const notice = resolveSystemNotice(
			message({
				sender: colleague,
				system: {
					type: 'member_removed',
				},
			}),
			thread({
				members: [
					operator,
					client,
				],
			}),
		);
		expect(participantName(notice.actor)).toBe('Oleh Bondar');
	});

	// [Claude] ADR 0004 addendum: the member change comes with the message
	describe('for a message that carries its own member change', () => {
		const joined = (member: Record<string, unknown>, sender = colleague) => ({
			...message({
				sender,
				system: {
					type: 'member_added',
				},
			}),
			memberChange: {
				type: 'member_added' as const,
				member,
			},
		});

		it('names the member it carries, not the sender, with or without a thread', () => {
			const change = joined({
				id: operator.id,
				contact: operator.contact,
			});
			expect(resolveSystemNotice(change).actor).toEqual({
				id: operator.id,
				contact: operator.contact,
			});
			expect(resolveSystemNotice(change, thread()).actor?.id).toBe(operator.id);
		});

		it('takes the member’s name when it has no contact', () => {
			const notice = resolveSystemNotice(
				joined({
					id: 'm-gone',
					name: 'Ann',
				}),
			);
			expect(notice.actor).toEqual({
				id: 'm-gone',
				contact: {
					name: 'Ann',
				},
			});
			expect(participantName(notice.actor)).toBe('Ann');
		});

		it('credits nobody when the member has neither', () => {
			expect(
				resolveSystemNotice(
					joined({
						id: 'm-gone',
					}),
				).actor,
			).toBeUndefined();
		});
	});

	it('names the sender without a thread or a member change', () => {
		const notice = resolveSystemNotice({
			...message({
				sender: colleague,
				system: {
					type: 'transferred',
				},
			}),
			memberChange: undefined,
		});
		expect(notice.actor).toBe(colleague);
		expect(notice.textKey).toBe('systemNotice.transferred');
	});

	it('keeps the backend’s text for a type it does not know, without a thread', () => {
		const notice = resolveSystemNotice(
			message({
				body: 'Flow says hi',
				system: {
					type: 'flow_custom',
				},
			}),
		);
		expect(notice).toMatchObject({
			textKey: null,
			fallbackText: 'Flow says hi',
		});
	});
});
