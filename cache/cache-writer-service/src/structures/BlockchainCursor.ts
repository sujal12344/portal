import AppConfigModel from '../../../cache-common/models/app-configs';

class BlockchainCursor {
    protected id: string;
    protected name: string;
    protected _height: number = 0;
    protected heightCallbacks: Record<number, Array<() => void | Promise<void>>> = {};
    protected timeCallbacks: Array<[number, () => void | Promise<void>]> = [];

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
        await AppConfigModel.updateOne(
            { id: this.id },
            { $set: { id: this.id, name: this.name, value: height } },
            { upsert: true },
        );

        await this.runHeightCallbacks(height);
        await this.runTimeCallbacks(Date.now());

        this._height = height;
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
