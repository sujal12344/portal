import type { IDuck, TLocation, WithUsedKey } from '../config/types';
import { NYCDucksDucksModel, ducksCacheModel } from '../database';
import { isReadonly } from '../utils';

const ducksRepository = {
    async getAll(): Promise<IDuck[]> {
        return ducksCacheModel.find({}).lean().exec();
    },

    async getOtherDucksNearby(address: string, location: TLocation, maxDistance: number, limit: number) {
        return ducksCacheModel
            .aggregate(
                [
                    {
                        $geoNear: {
                            near: { type: 'Point', coordinates: [...location.coordinates] },
                            distanceField: 'currentDistance',
                            maxDistance,
                            query: {
                                owner: {
                                    $ne: address,
                                },
                            },
                            spherical: true,
                        },
                    },
                    {
                        $lookup: {
                            from: 'hunt-user-settings',
                            localField: 'owner',
                            foreignField: 'userAddress',
                            as: 'settings',
                        },
                    },
                    //eslint-disable-next-line @typescript-eslint/no-explicit-any
                    { $match: { $or: [{ settings: { $size: 0 } }, { 'settings.0.showMyDucks': true }] as any } },
                    { $sort: { currentDistance: 1 } },
                    { $limit: limit },
                ],
                { allowDiskUse: true },
            )
            .exec();
    },

    async getUnusedMarketingDucks(): Promise<Array<IDuck & WithUsedKey>> {
        return NYCDucksDucksModel.find({ used: { $ne: true } })
            .lean()
            .exec();
    },

    async setMarketingDuckUsed(duckId: string): Promise<IDuck & WithUsedKey> {
        return NYCDucksDucksModel.findOneAndUpdate({ assetId: duckId }, { $set: { used: true } })
            .lean()
            .exec();
    },

    async dumpDucksToCache(ducks: IDuck[]): Promise<void> {
        if (isReadonly()) {
            return;
        }
        if (ducks.length === 0) {
            await ducksCacheModel.deleteMany().exec();
            return;
        }
        const ts = Date.now();
        const bulkOp = ducksCacheModel.collection.initializeUnorderedBulkOp();
        ducks.forEach((duck) => {
            bulkOp
                .find({ assetId: duck.assetId })
                .upsert()
                .updateOne({ $set: { ...duck, lastSeen: ts } });
        });

        await bulkOp.execute();
        await ducksCacheModel.deleteMany({ lastSeen: { $ne: ts } }).exec();
    },
};

export default ducksRepository;
