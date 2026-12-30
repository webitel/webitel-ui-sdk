import { z } from 'zod';

/**
 * Originate timeout of a predictive queue for one communication type.
 *
 * The 1..3600 seconds range repeats the backend check: engine rejects a queue
 * outside it (`QueueCommunicationTimeoutMaxSec` in `model/cc_queue.go`).
 *
 * [WMSG-550](https://webitel.atlassian.net/browse/WMSG-550)
 */
export const queueCommunicationTimeoutSchema = z.object({
	typeId: z.number().int().positive(),
	timeout: z.number().int().min(1).max(3600),
});
