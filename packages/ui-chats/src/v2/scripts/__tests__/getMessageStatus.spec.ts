import { toReadStates } from '@webitel/chat-web-sdk';
import { describe, expect, it } from 'vitest';

import type { ChatMessage, ThreadModel } from '../../types';
import { getMessageStatus as getStatus } from '../getMessageStatus';
import { bot, client, message, operator, thread } from './fixtures';

/** the thread's read states, as a history without a timeline reads them */
const getMessageStatus = (
	chatMessage: ChatMessage,
	chatThread: ThreadModel,
	selfMemberId: string,
) =>
	getStatus(chatMessage, {
		thread: chatThread,
		readStates: toReadStates(chatThread),
		selfMemberId,
	});

const own = (seq: string | null) =>
	message({
		sender: operator,
		seq,
	});

describe('getMessageStatus', () => {
	it('shows no ticks on the client’s messages', () => {
		expect(
			getMessageStatus(
				message({
					sender: client,
				}),
				thread(),
				operator.id,
			),
		).toBeNull();
	});

	it('shows no ticks on deleted or system messages', () => {
		expect(
			getMessageStatus(
				{
					...own('1'),
					deleted: true,
				},
				thread(),
				operator.id,
			),
		).toBeNull();
		expect(
			getMessageStatus(
				message({
					sender: operator,
					system: {
						type: 'transferred',
					},
				}),
				thread(),
				operator.id,
			),
		).toBeNull();
	});

	it('shows sending and failed while this client sends a message', () => {
		// not on the server yet: no sender, no seq, only the echo token
		const unsent = message({
			sender: undefined,
			seq: undefined,
			sendId: 'send-1',
		});
		expect(
			getMessageStatus(
				{
					...unsent,
					status: 'sending',
				},
				thread(),
				operator.id,
			),
		).toBe('sending');
		expect(
			getMessageStatus(
				{
					...unsent,
					status: 'failed',
				},
				thread(),
				operator.id,
			),
		).toBe('failed');
	});

	it('shows failed on a message the server could not deliver', () => {
		expect(
			getMessageStatus(
				{
					...own('4'),
					status: 'failed',
				},
				thread(),
				operator.id,
			),
		).toBe('failed');
	});

	it('follows the read states it is given over the thread as fetched', () => {
		const fetched = thread({
			readStates: [
				{
					memberId: client.id,
					readUpToSeq: '2',
				},
			],
		});
		expect(
			getStatus(own('5'), {
				thread: fetched,
				readStates: {
					[client.id]: {
						readUpToSeq: 5,
					},
				},
				selfMemberId: operator.id,
			}),
		).toBe('read');
	});

	it('ignores the contact-centre side’s own horizons', () => {
		const t = thread({
			members: [
				operator,
				client,
				bot,
			],
			readStates: [
				{
					memberId: operator.id,
					readUpToSeq: '100',
				},
				{
					memberId: bot.id,
					readUpToSeq: '100',
				},
			],
		});
		expect(getMessageStatus(own('3'), t, operator.id)).toBe('sent');
	});

	// A re-joined operator gets a new member id, but the thread snapshot (and so
	// selfMemberId) still holds the old one; their contact is the stable identity.
	describe('after the operator rejoined with a new member id', () => {
		const oldMember = {
			id: 'm-me-old',
			contact: {
				name: 'Dania',
				type: 'webitel',
				sub: '164',
				iss: 'webitel',
			},
		};
		const newMember = {
			id: 'm-me-new',
			contact: {
				name: 'Dania',
				type: 'webitel',
				sub: '164',
				iss: 'webitel',
			},
		};
		const t = thread({
			members: [
				oldMember,
				client,
			],
			readStates: [
				{
					memberId: client.id,
					readUpToSeq: '5',
				},
			],
		});

		it('still treats their messages as their own', () => {
			expect(
				getMessageStatus(
					message({
						sender: newMember,
						seq: '3',
					}),
					t,
					oldMember.id,
				),
			).toBe('read');
		});

		it('does not claim another operator’s message', () => {
			const other = {
				id: 'm-other',
				contact: {
					name: 'Ola',
					type: 'webitel',
					sub: '289',
					iss: 'webitel',
				},
			};
			expect(
				getMessageStatus(
					message({
						sender: other,
					}),
					t,
					oldMember.id,
				),
			).toBeNull();
		});

		it('does not match the same subject from another issuer', () => {
			const lookalike = {
				id: 'm-x',
				contact: {
					name: 'Dania',
					type: 'telegram',
					sub: '164',
					iss: 'telegram',
				},
			};
			expect(
				getMessageStatus(
					message({
						sender: lookalike,
					}),
					t,
					oldMember.id,
				),
			).toBeNull();
		});
	});
});
