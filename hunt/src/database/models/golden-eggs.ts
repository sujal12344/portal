import { model, Schema } from 'mongoose';

import { IGoldenEgg, RewardTypesEnum, TReward } from '../../config/types';
import multiPointSchema from '../schemas/multi-point';
import pointSchema from '../schemas/point';

export const rewardSchema = new Schema<TReward>({
    type: {
        type: String,
        enum: RewardTypesEnum,
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    multiplier: {
        type: Number,
        index: true,
        required: true,
        default: 1,
    },
    referrerRewardAmount: {
        type: Number,
    },
    receiverAddress: {
        type: String,
        index: true,
    },
    receiverDeviceId: {
        type: String,
        index: true,
    },
    paid: {
        type: Boolean,
        required: true,
        default: false,
    },
    paymentDate: {
        type: Date,
        required: false,
    },
    paymentTransactionId: {
        type: String,
        required: false,
    },
    meta: {
        type: Schema.Types.Mixed,
        required: false,
    },
    duckOwnerRewardAmount: {
        type: Number,
        default: 0,
    },
    duckOwner: {
        type: String,
    },
});

export const goldenEggSchema = new Schema<IGoldenEgg>({
    eggId: { type: String, required: true, index: true },
    createdByDuckId: { type: String, required: true, index: true },
    createdByDuckGenotype: { type: String, index: true },
    createdByUserAddress: { type: String, required: true, index: true },
    location: { type: pointSchema, required: true },
    virtualLocations: [{ type: pointSchema, required: false, default: [] }],
    virtualLocationsMultiPoint: { type: multiPointSchema, required: false, sparse: true, index: '2dsphere' },
    createdAt: { type: Schema.Types.Date, required: true },
    validTill: { type: Schema.Types.Date, required: true },
    opened: { type: Schema.Types.Boolean, required: true },
    openedAt: { type: Schema.Types.Date, required: false },
    openedByUserAddress: { type: String, required: false, index: true },
    referrerAddress: { type: String, required: false, index: true },
    openedByDeviceId: { type: String, required: false, index: true },
    openedEggLocation: { type: pointSchema, required: false },
    openedUserLocation: { type: pointSchema, required: false },
    reward: { type: rewardSchema, required: false },
    marketing: { type: Boolean, required: false },
    imageHasNoSalt: { type: Boolean, required: false, default: false },
    ropeUsed: { type: Schema.Types.Boolean, default: false },
    ropedByUserAddress: { type: Schema.Types.String, sparse: true, index: true },
    userAddressAttachedAt: { type: Schema.Types.Date, required: false },
    blockedAt: { type: Schema.Types.Date, required: false },
    tinsel: { type: Boolean, required: false },
    freezedBy: { type: String, required: false, index: true },
});

goldenEggSchema.index({ 'reward.receiverAddress': 1, 'reward.paid': 1, 'blockedAt': 1 }, { sparse: true });
goldenEggSchema.index({ 'virtualLocations.4': 1, 'validTill': 1 }, { sparse: true });

const goldenEggModel = model<IGoldenEgg>('GoldenEggs', goldenEggSchema);

goldenEggModel.updateMany({ 'reward.multiplier': null }, { $set: { 'reward.multiplier': 1 } });

export default goldenEggModel;
