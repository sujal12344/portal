import { Document, Model, model, Schema } from 'mongoose';
import { promisify } from 'util';

import type { IDuckType } from '$shared/types';

import { WarsResponseMessage } from '$shared/enums';
import { getCacheData, redisClient, removeCachedData, setCacheData } from '../../../cache';

// TODO: Maybe referencing through 'this' could help eliminate this suppression
/* eslint-disable @typescript-eslint/no-use-before-define */

export interface IDuckDocument extends IDuckType, Document {}
interface IDuckModel extends Model<IDuckDocument> {
    UnlockAll(): Promise<void>;
    GetRentedDuck(address: string): Promise<IDuckType>;
    LockDuck(assetId: string, address: string): Promise<WarsResponseMessage>;
    UnlockDuck(assetId: string, address: string): Promise<void>;
}

export const getDuckRentedByKey = (address: string) => `DUCK_RENTED_${address}`;

const DuckSchema = new Schema<IDuckDocument>({
    isActive: { type: Schema.Types.Boolean, index: true },
    owner: { type: Schema.Types.String, index: true },
    farmContract: { type: Schema.Types.String, index: true },
    selectFarmContract: { type: Schema.Types.String, index: true },
    assetId: { type: Schema.Types.String, unique: true },
    name: { type: Schema.Types.String },
    issueHeight: { type: Schema.Types.Number },
    rarity: { type: Schema.Types.Number },
    achievements: { type: Schema.Types.Mixed },
    items: [{ type: Schema.Types.String }],
    stats: { type: Schema.Types.Mixed, select: false },
    rentedBy: { type: Schema.Types.Mixed } as any,
    lvl: { type: Schema.Types.Number },
    changeFarmAt: { type: Schema.Types.Number },
});

DuckSchema.statics.GetRentedDuck = (address: string): Promise<IDuckType | null> =>
    getCacheData(getDuckRentedByKey(address));

DuckSchema.statics.UnlockAll = async (): Promise<void> => {
    const lockKeys = await promisify(redisClient.keys).bind(redisClient)(getDuckRentedByKey('*'));
    await Promise.all([
        lockKeys.length ? promisify(redisClient.del).bind(redisClient)(lockKeys) : null,

        DuckModel.updateMany(
            {
                $and: [{ rentedBy: { $exists: true } }, { $expr: { $gt: [{ $size: '$rentedBy' }, 0] } }],
            },
            { rentedBy: [] },
        ),
    ]);
};

DuckSchema.statics.LockDuck = async (assetId: string, address: string): Promise<WarsResponseMessage> =>
    DuckModel.findOne({
        assetId,
        $or: [{ rentedBy: { $size: 0 } }, { rentedBy: { $exists: false } }],
    }).then(async (duckDocument) => {
        let response;
        if (duckDocument) {
            await DuckModel.updateOne(
                {
                    assetId,
                    $or: [{ rentedBy: { $size: 0 } }, { rentedBy: { $exists: false } }],
                },
                { $push: { rentedBy: { address, at: Date.now() } } },
                { projection: { stats: false }, lean: true },
            ).then(async (document) => {
                if (document.modifiedCount === 1) {
                    await setCacheData(getDuckRentedByKey(address), duckDocument);
                    response = WarsResponseMessage.DuckFoundAndUpdated;
                } else {
                    response = WarsResponseMessage.DuckFoundButNotUpdated;
                }
            });
        } else {
            response = WarsResponseMessage.DuckNotFound;
        }

        return response;
    });

DuckSchema.statics.UnlockDuck = (assetId: string, address: string): Promise<void> =>
    Promise.all([
        removeCachedData(getDuckRentedByKey(address)),
        DuckModel.updateOne(
            { assetId },
            {
                $pull: { rentedBy: { address } },
            },
        ),
    ]).then(() => undefined);

const DuckModel = model<IDuckDocument, IDuckModel>('Duck', DuckSchema);

export default DuckModel;
