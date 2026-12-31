import { describe, expect, it } from 'vitest';

import { ChatPerspective } from '../../types';
import { isOutgoingMessage } from '../isOutgoingMessage';
import { bot, client, colleague, message, operator, thread } from './fixtures';

const internalThread = thread({
	members: [
		operator,
		colleague,
		bot,
	],
});

describe('isOutgoingMessage', () => {
	describe('with a client in the thread', () => {
		const withClient = thread({
			members: [
				operator,
				colleague,
				bot,
				client,
			],
		});

		it.each([
			[
				'the operator',
				operator,
			],
			[
				'a colleague',
				colleague,
			],
			[
				'a bot',
				bot,
			],
		])('puts %s on the operator’s side', (_who, sender) => {
			expect(
				isOutgoingMessage({
					message: message({
						sender,
					}),
					thread: withClient,
					selfMemberId: operator.id,
				}),
			).toBe(true);
		});

		it('puts the client on the other side', () => {
			expect(
				isOutgoingMessage({
					message: message({
						sender: client,
					}),
					thread: withClient,
					selfMemberId: operator.id,
				}),
			).toBe(false);
		});
	});

	describe('between colleagues', () => {
		it('puts only the operator on the operator’s side', () => {
			const outgoing = (sender: typeof operator) =>
				isOutgoingMessage({
					message: message({
						sender,
					}),
					thread: internalThread,
					selfMemberId: operator.id,
				});

			expect(outgoing(operator)).toBe(true);
			expect(outgoing(colleague)).toBe(false);
			expect(outgoing(bot)).toBe(false);
		});

		it('puts nobody on it while the operator’s member is unknown', () => {
			expect(
				isOutgoingMessage({
					message: message({
						sender: operator,
					}),
					thread: internalThread,
					selfMemberId: '',
				}),
			).toBe(false);
		});
	});
});

describe('a message this client is still sending', () => {
	const unsent = message({
		sender: undefined,
		seq: undefined,
		sendId: 'send-1',
		status: 'sending',
	});

	it('sits on the operator’s side with a client in the thread', () => {
		expect(
			isOutgoingMessage({
				message: unsent,
				thread: thread(),
				selfMemberId: operator.id,
			}),
		).toBe(true);
	});

	it('sits on the operator’s side between colleagues', () => {
		expect(
			isOutgoingMessage({
				message: unsent,
				thread: internalThread,
				selfMemberId: operator.id,
			}),
		).toBe(true);
	});
});

// [Claude] the one using the UI is the client (a site visitor)
describe('from a client’s perspective', () => {
	const withClient = thread({
		members: [
			operator,
			bot,
			client,
		],
	});

	const isOutgoing = (chatMessage: ReturnType<typeof message>) =>
		isOutgoingMessage({
			message: chatMessage,
			thread: withClient,
			selfMemberId: client.id,
			perspective: ChatPerspective.Client,
		});

	it('puts only the client’s own messages on the outgoing side', () => {
		expect(
			isOutgoing(
				message({
					sender: client,
				}),
			),
		).toBe(true);
		expect(
			isOutgoing(
				message({
					sender: operator,
				}),
			),
		).toBe(false);
		expect(
			isOutgoing(
				message({
					sender: bot,
				}),
			),
		).toBe(false);
	});

	it('puts the message the client is still sending there before the thread has members', () => {
		expect(
			isOutgoingMessage({
				message: message({
					sender: undefined,
					seq: undefined,
					sendId: 'send-1',
					status: 'sending',
				}),
				thread: {
					id: 'thread-1',
					members: [],
				},
				selfMemberId: '',
				perspective: ChatPerspective.Client,
			}),
		).toBe(true);
	});
});
