import AppConfigModel from '../../../cache-common/models/app-configs';

class BlockchainCursor {
    protected id: string;
    protected name: string;
    protected _height: number = 0;
    protected heightCallbacks: Record<number, Array<() => void | Promise<void>>> = {};
    protected timeCallbacks: Array<[number, () => void | Promise<void>]> = [];

    // Batching support
    private pendingHeight: number | null = null;
    private flushTimer: NodeJS.Timeout | null = null;
    private readonly BATCH_INTERVAL_MS = 2000; // Flush every 2 seconds
    private isShuttingDown = false;

    private runHeightCallbacks = async (height: number) => {
        if (height in this.heightCallbacks) {
            for (const callback of this.heightCallbacks[height]) {
                await callback();
            }
            delete this.heightCallbacks[height];
        }
    };

    private runTimeCallbacks = async (currentTime: number) => {
        const newTimeCallbacks = [];
        let current;
        while ((current = this.timeCallbacks.pop())) {
            const [time, callback] = current;
            if (time <= currentTime) {
                await callback();
            } else {
                newTimeCallbacks.push([time, callback]);
            }
        }
        this.timeCallbacks = newTimeCallbacks;
    };

    get height(): number {
        return this._height;
    }

    constructor(key: string, name: string) {
        this.id = key;
        this.name = name;
    }

    async setup({ getDefaultHeight }: { getDefaultHeight: () => number | Promise<number> }): Promise<number> {
        const currentHeightDocument = await AppConfigModel.findOne({ id: this.id }).lean();
        this._height = currentHeightDocument?.value ?? (await getDefaultHeight());
        console.log('setup cursor', this.id, currentHeightDocument, getDefaultHeight, this._height);
        return this._height;
    }

    async setHeight(height: number): Promise<void> {
        // Store pending height
        this.pendingHeight = height;

        // Update in-memory height immediately
        this._height = height;

        // Schedule batched write if not already scheduled
        if (!this.flushTimer && !this.isShuttingDown) {
            this.flushTimer = setTimeout(() => this.flushPendingHeight(), this.BATCH_INTERVAL_MS);
        }

        // Run callbacks immediately (don't wait for DB write)
        await this.runHeightCallbacks(height);
        await this.runTimeCallbacks(Date.now());
    }

    private async flushPendingHeight(): Promise<void> {
        if (this.pendingHeight !== null) {
            const heightToWrite = this.pendingHeight;
            this.pendingHeight = null;

            try {
                await AppConfigModel.updateOne(
                    { id: this.id },
                    { $set: { id: this.id, name: this.name, value: heightToWrite } },
                    { upsert: true },
                );
            } catch (error) {
                console.error(`[BlockchainCursor] Failed to write height ${heightToWrite} for ${this.name}:`, error);
                // Restore pending height for retry
                this.pendingHeight = heightToWrite;
            }
        }

        this.flushTimer = null;
    }

    async flush(): Promise<void> {
        this.isShuttingDown = true;

        if (this.flushTimer) {
            clearTimeout(this.flushTimer);
            this.flushTimer = null;
        }

        await this.flushPendingHeight();
    }

    on(height: number, callback: () => void | Promise<void>) {
        if (!(height in this.heightCallbacks)) {
            this.heightCallbacks[height] = [];
        }
        this.heightCallbacks[height].push(callback);
    }

    at(time: number, callback: () => void | Promise<void>) {
        this.timeCallbacks.push([time, callback]);
    }
}

export default BlockchainCursor;
