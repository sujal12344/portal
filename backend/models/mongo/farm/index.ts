import { Document, Model, Schema } from 'mongoose';

import type { IFarmType } from '$shared/types';

import { ICollectiveFarmReward } from '../collective-farms/ICollectiveFarmReward';
import { cacheMongoose } from '../index';

// TODO: Maybe referencing through 'this' could help eliminate this suppression
/* eslint-disable @typescript-eslint/no-use-before-define */

const TTL = 10 * 60e3;

const lru = {
    ttl: 0,
    data: null,
};

interface IFarmDocument extends IFarmType, Document {}

interface IFarmModel extends Model<IFarmDocument> {
    getFromCache(): Promise<IFarmDocument[]>;

    getFarmMap(): Promise<{ [key: string]: void }>;
}

const FarmSchema = new Schema<IFarmDocument>(
    {
        title: { type: Schema.Types.String },
        description: { type: Schema.Types.String },
        threshold: { type: Schema.Types.Number },
        fee: { type: Schema.Types.Number },
        contacts: { type: Schema.Types.String },
        contract: { type: Schema.Types.String, unique: true },
        publicKey: { type: Schema.Types.String, unique: true },
        participants: { type: Schema.Types.Number },
        totalLiquidity: { type: Schema.Types.Number },
        socials: { type: Schema.Types.Mixed } as any,
        cover: { type: Schema.Types.String },
        stakingContract: { type: Schema.Types.String },
        active: { type: Schema.Types.Boolean, default: false },
    },
    { strict: false },
);

const FarmRewardSchema = new Schema<ICollectiveFarmReward>({
    address: { type: Schema.Types.String, index: true },
    collectiveFarm: { type: Schema.Types.String, index: true },
    amount: { type: Schema.Types.Number },
    timestamp: { type: Schema.Types.Date, index: true },
});

FarmSchema.statics.getFarmMap = async (): Promise<{ [key: string]: void }> => {
    const farms = await FarmModel.getFromCache();

    return farms.reduce(
        (acc, farm) => {
            // eslint-disable-next-line no-param-reassign
            acc[farm.contract] = undefined;
            return acc;
        },
        {} as { [key: string]: void },
    );
};

FarmSchema.statics.getFromCache = async (): Promise<IFarmDocument[]> => {
    if (lru.data && lru.ttl && lru.ttl > Date.now()) return lru.data;

    lru.ttl = Date.now() + TTL;
    lru.data = await FarmModel.find({}, {}, { lean: true });

    return lru.data;
};

const FarmModel = cacheMongoose.model<IFarmDocument, IFarmModel>('Farm', FarmSchema);
export const FarmRewardModel = cacheMongoose.model<ICollectiveFarmReward>('FarmReward', FarmRewardSchema);

export default FarmModel;
export const getCollectiveFarmsObject = async (): Promise<Record<addressId, IFarmDocument>> => {
    const allFarms = await FarmModel.find({ active: true });
    return allFarms.reduce((acc, farm) => {
        // eslint-disable-next-line no-param-reassign
        acc[farm.contract] = farm;
        return acc;
    }, {});
};
