import { MigrateDeletedEggsQueue } from './MigrateDeletedEggsWorkerQueue';
import { mongoService } from '../../database';
import { model, Schema } from 'mongoose';
import { IGoldenEgg } from '../../config/types';
import pointSchema from '../../database/schemas/point';
import multiPointSchema from '../../database/schemas/multi-point';
import goldenEggModel, { rewardSchema } from '../../database/models/golden-eggs';

export default async function MigrateDeletedEggsWorker(): Promise<void> {
    MigrateDeletedEggsQueue.process(1, async (_, done) => {
        try {
            const deletedEggs = await deletedEggsModel.find().lean();
            const eggIds = deletedEggs.map(({ eggId }) => eggId);
            const goldenEggs = await goldenEggModel.find({
                eggId: { $in: eggIds },
            });

            const filteredDeletedEggs = deletedEggs.filter(
                (deletedEgg) => !goldenEggs.some((goldenEgg) => goldenEgg.eggId === deletedEgg.eggId),
            );

            const result = await goldenEggModel.insertMany(
                filteredDeletedEggs.map(({ reason, ...rest }) => ({ ...rest, blockedAt: reason.detectedAt })),
            );
            done();
        } catch (error) {
            done(error);
        } finally {
            await mongoService.getMongoose().disconnect();
            await MigrateDeletedEggsQueue.close();
        }
    });

    await MigrateDeletedEggsQueue.add(null);
}

export interface IDeletedEgg extends IGoldenEgg {
    reason: {
        cheaterAddress?: string;
        count: number;
        detectedAt: Date;
    };
}

export const deletedEggSchema = new Schema<IDeletedEgg>({
    eggId: { type: String, required: true, index: true },
    createdByDuckId: { type: String, required: true, index: true },
    createdByUserAddress: { type: String, required: true, index: true },
    location: { type: pointSchema, required: true },
    virtualLocations: [{ type: pointSchema, required: false, default: [] }],
    virtualLocationsMultiPoint: { type: multiPointSchema, required: false, sparse: true, index: '2dsphere' },
    createdAt: { type: Schema.Types.Date, required: true },
    validTill: { type: Schema.Types.Date, required: true },
    opened: { type: Schema.Types.Boolean, required: true },
    openedAt: { type: Schema.Types.Date, required: false },
    openedByUserAddress: { type: String, required: false, index: true },
    openedByDeviceId: { type: String, required: false, index: true },
    openedEggLocation: { type: pointSchema, required: false },
    openedUserLocation: { type: pointSchema, required: false },
    reward: { type: rewardSchema, required: false },
    marketing: { type: Boolean, required: false },
    imageHasNoSalt: { type: Boolean, required: false, default: false },
    reason: { type: Schema.Types.Mixed, required: true },
});

const deletedEggsModel = model<IDeletedEgg>('deleted-eggs', deletedEggSchema);
