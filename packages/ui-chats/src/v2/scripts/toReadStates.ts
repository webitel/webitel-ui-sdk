import { applyReadStates, createTimelineState } from '@webitel/chat-web-sdk';

import type { ChatReadStates, ThreadModel } from '../types';

/**
 * The thread's read horizons by member id, as a thread timeline keeps them,
 * for a history rendered without one (a closed chat).
 */
export const toReadStates = (thread: ThreadModel): ChatReadStates =>
	applyReadStates(createTimelineState(thread.id ?? ''), thread.readStates ?? [])
		.readStates;
