import type { IDuck } from '../config/types';
import { huntDucksModel } from '../database';
import { isReadonly } from '../utils';

const huntDucksRepository = {
    async getDuck(duckId: string): Promise<IDuck> {
        return huntDucksModel.findOne({ assetId: duckId }).lean();
    },

    async setDuckUnlockRequest(duckId): Promise<void> {
        if (isReadonly()) {
            return;
        }

        await huntDucksModel.updateOne(
            { assetId: duckId },
            { $set: { unlockRequestAt: new Date() } },
            { upsert: true },
        );
    },
};

export default huntDucksRepository;
