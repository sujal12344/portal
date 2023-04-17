import { Queue } from 'bullmq';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';

export default class BullBoard {
    private static instance: BullBoard;

    public readonly PATH = '/api/game/monitor';

    public readonly serverAdapter = new ExpressAdapter();

    private constructor(queues: Queue[]) {
        const queueAdapters = queues.map(
            (queue) => new BullMQAdapter(queue, { readOnlyMode: false, allowRetries: true }),
        );
        this.serverAdapter.setBasePath(this.PATH);

        createBullBoard({
            queues: queueAdapters,
            serverAdapter: this.serverAdapter,
        });
    }

    public static getInstance(queues: Queue[]): BullBoard {
        if (!BullBoard.instance) {
            BullBoard.instance = new BullBoard(queues);
        }

        return BullBoard.instance;
    }
}
