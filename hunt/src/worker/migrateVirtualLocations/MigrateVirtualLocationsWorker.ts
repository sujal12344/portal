import { MigrateVirtualLocationsQueue } from './MigrateVirtualLocationsWorkerQueue';
import { mongoService } from '../../database';
import { LocationTypesEnum } from '../../config/types';
import goldenEggModel from '../../database/models/golden-eggs';

export default async function MigrateVirtualLocationsWorker(): Promise<void> {
    MigrateVirtualLocationsQueue.process(1, async (_, done) => {
        try {
            const eggs = await goldenEggModel
                .find({
                    virtualLocationsMultiPoint: { $exists: false },
                })
                .lean();

            for (let index = 0; index < eggs.length; index++) {
                const egg = eggs[index];
                await goldenEggModel.findOneAndUpdate(
                    {
                        eggId: egg.eggId,
                    },
                    {
                        $set: {
                            virtualLocationsMultiPoint: {
                                type: LocationTypesEnum.MultiPoint,
                                coordinates: egg.virtualLocations.map(({ coordinates }) => coordinates),
                            },
                        },
                    },
                );
            }

            done();
        } catch (error) {
            done(error);
        } finally {
            await mongoService.getMongoose().disconnect();
            await MigrateVirtualLocationsQueue.close();
        }
    });

    await MigrateVirtualLocationsQueue.add(null);
}
