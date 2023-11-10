import type { FilterQuery } from 'mongoose';
import * as geolib from 'geolib';

import {
    IDateParams,
    IDeletedEgg,
    IGoldenEgg,
    ILeaderboardItem,
    IOpenedEggsInfoByAddress,
    IOpenedEggsStatsByDate,
    LocationTypesEnum,
    RewardTypesEnum,
    TLocation,
    TReward,
    ILeaderboardParams,
} from '../config/types';
import { ONE_DAY, UNKNOWN_ADDRESS } from '../constants';
import { goldenEggModel, mongoService, userLocationModel } from '../database';
import { isReadonly, log } from '../utils';
import dayjs from 'dayjs';

const getEggsFilterQuery = ({ from, to }: IDateParams): FilterQuery<IGoldenEgg> => {
    const query: FilterQuery<IGoldenEgg> = {};
    const openedAtQuery: any = {};
    const userAddressAttachedAtQuery: any = {};
    if (from || to) {
        openedAtQuery.openedAt = {};
        userAddressAttachedAtQuery.userAddressAttachedAt = {};
        if (from) {
            openedAtQuery.openedAt['$gte'] = new Date(from);
            userAddressAttachedAtQuery.userAddressAttachedAt['$gte'] = new Date(from);
        }
        if (to) {
            openedAtQuery.openedAt['$lt'] = new Date(to);
            userAddressAttachedAtQuery.userAddressAttachedAt['$lt'] = new Date(to);
        }
    }
    query.$or = [
        {
            ...openedAtQuery,
            userAddressAttachedAt: { $exists: false },
        },
        userAddressAttachedAtQuery,
    ];
    return query;
};

const goldenEggRepository = {
    async get(eggId: string): Promise<IGoldenEgg | null> {
        return goldenEggModel.findOne({ eggId }).lean().exec();
    },

    async getEggByRewardId(rewardId: string): Promise<IGoldenEgg | null> {
        return goldenEggModel.findOne({ 'reward._id': rewardId }).lean().exec();
    },

    async create(egg: IGoldenEgg): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await goldenEggModel.create(egg);
    },

    async getDuckLaidEggs(duck: { assetId: string }): Promise<IGoldenEgg[]> {
        return goldenEggModel
            .find({
                createdByDuckId: duck.assetId,
                blockedAt: null,
            })
            .lean()
            .exec();
    },

    async getDuckLaidEggsCount(duck: { assetId: string }): Promise<number> {
        return goldenEggModel
            .countDocuments({
                createdByDuckId: duck.assetId,
                blockedAt: null,
            })
            .exec();
    },

    async getDuckLaidEggsLast24h(duck: { assetId: string }): Promise<IGoldenEgg[]> {
        return goldenEggModel
            .find({
                createdByDuckId: duck.assetId,
                createdAt: { $gt: new Date(Date.now() - ONE_DAY) },
                blockedAt: null,
            })
            .sort({ createdAt: -1 })
            .lean()
            .exec();
    },

    async getDuckLaidEggsCountLast24h(duck: { assetId: string }): Promise<number> {
        return goldenEggModel
            .countDocuments({
                createdByDuckId: duck.assetId,
                createdAt: { $gt: new Date(Date.now() - ONE_DAY) },
                blockedAt: null,
            })
            .exec();
    },

    async getUserEggs(address: string, filters: Object): Promise<IGoldenEgg[]> {
        return goldenEggModel
            .find({
                $and: [filters, { createdByUserAddress: address }],
            })
            .sort({ openedAt: -1 })
            .lean()
            .exec();
    },

    async getOtherPlayerEggs(
        address: string,
        location: TLocation,
        eggFilter: FilterQuery<IGoldenEgg>,
        maxDistance: number,
        limit: number,
    ) {
        return goldenEggModel.aggregate(
            [
                {
                    $geoNear: {
                        near: { type: 'Point', coordinates: [...location.coordinates] },
                        distanceField: 'currentDistance',
                        key: 'virtualLocationsMultiPoint',
                        maxDistance,
                        query: {
                            $and: [eggFilter, { createdByUserAddress: { $ne: address } }],
                        },
                        spherical: true,
                    },
                },
                { $sort: { currentDistance: 1 } },
                { $limit: limit },
            ],
            { allowDiskUse: true },
        );
    },

    async getEggsWithoutVirtualLocations(): Promise<IGoldenEgg[]> {
        return goldenEggModel
            .find({
                'virtualLocations.4': { $exists: false },
                'validTill': { $gt: new Date() },
            })
            .lean()
            .exec();
    },

    async getUnpaidRewardsForUser(address: string, deviceId?: string): Promise<IGoldenEgg[]> {
        const rewardCondition = [];

        if (address !== UNKNOWN_ADDRESS) {
            rewardCondition.push({ 'reward.receiverAddress': address });
        }
        if (deviceId) {
            rewardCondition.push({ 'reward.receiverDeviceId': deviceId });
        }

        return goldenEggModel.find({ '$or': rewardCondition, 'reward.paid': false, 'blockedAt': null }).lean().exec();
    },

    async getPaidRewardsForUser(address: string, deviceId?: string): Promise<IGoldenEgg[]> {
        const rewardCondition = [];

        if (address !== UNKNOWN_ADDRESS) {
            rewardCondition.push({ 'reward.receiverAddress': address });
        }
        if (deviceId) {
            rewardCondition.push({ 'reward.receiverDeviceId': deviceId });
        }

        return goldenEggModel.find({ '$or': rewardCondition, 'reward.paid': true, 'blockedAt': null }).lean().exec();
    },

    async getAllOpenedEggs(): Promise<IGoldenEgg[]> {
        return goldenEggModel.find({ opened: true }).lean().exec();
    },

    async getOpenedEggsByAddress({
        userAddress,
        from,
        to,
    }: { userAddress: string } & IDateParams): Promise<IGoldenEgg[]> {
        const query = getEggsFilterQuery({ from, to });
        query.opened = true;
        query.openedByUserAddress = userAddress;

        const eggs: IGoldenEgg[] = await goldenEggModel.find(query).sort({ openedAt: -1 }).lean().exec();

        for (const egg of eggs) {
            if (egg.openedUserLocation == null) {
                const userLocation = await userLocationModel
                    .findOne({
                        deviceId: egg.openedByDeviceId,
                        createdAt: {
                            $gte: (egg.openedAt?.valueOf() ?? 0) - 2.5 * 1000,
                            $lt: (egg.openedAt?.valueOf() ?? 0) + 2.5 * 1000,
                        },
                    })
                    .lean();
                egg.openedUserLocation = userLocation?.location;
            }

            if (egg.openedEggLocation == null) {
                const { coordinates } = egg.virtualLocationsMultiPoint?.coordinates.reduce(
                    (res: { minimalDistance: number; coordinates: readonly [number, number] }, coordinates) => {
                        const distance = geolib.getDistance(
                            {
                                latitude: coordinates[1],
                                longitude: coordinates[0],
                            },
                            {
                                latitude: egg.openedUserLocation?.coordinates[1] ?? 0,
                                longitude: egg.openedUserLocation?.coordinates[0] ?? 0,
                            },
                        );

                        return distance < res.minimalDistance ? { minimalDistance: distance, coordinates } : res;
                    },
                    { minimalDistance: Infinity, coordinates: [0, 0] as const },
                );
                egg.openedEggLocation = {
                    type: LocationTypesEnum.Point,
                    coordinates,
                };
            }
        }

        return eggs;
    },

    async getOpenedEggsByPeriod({
        userAddress,
        from,
        to,
    }: { userAddress?: string } & IDateParams): Promise<IOpenedEggsInfoByAddress[]> {
        const query = getEggsFilterQuery({ from, to });
        query.opened = true;
        query.openedByUserAddress = { $ne: UNKNOWN_ADDRESS };

        if (userAddress) {
            query.openedByUserAddress = userAddress;
        }

        return goldenEggModel
            .aggregate([
                { $match: query },
                {
                    $group: {
                        _id: { openedByUserAddress: '$openedByUserAddress' },
                        userAddress: { $first: '$openedByUserAddress' },
                        count: {
                            $sum: 1,
                        },
                        reward: {
                            $sum: {
                                $multiply: ['$reward.amount', '$reward.multiplier'],
                            },
                        },
                    },
                },
                {
                    $lookup: {
                        from: 'hunt-cheats',
                        as: 'cheats',
                        let: {
                            userAddress: '$userAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$userAddress', '$userAddress'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    userAddress: { $first: '$userAddress' },
                                    reasons: { $push: '$reason' },
                                    cheatIds: { $push: '$_id' },
                                    submittedCheatsCount: { $sum: { $toInt: '$submitted' } },
                                },
                            },
                        ],
                    },
                },
                {
                    $lookup: {
                        from: 'ducksinhunts',
                        as: 'ducks',
                        let: {
                            userAddress: '$userAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$userAddress', '$owner'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    count: {
                                        $sum: 1,
                                    },
                                },
                            },
                        ],
                    },
                },
                { $sort: { count: -1, userAddress: -1 } },
            ])
            .exec();
    },

    async getNotPaidUsersWithDucks() {
        const query = {
            'opened': true,
            'openedByUserAddress': { $ne: UNKNOWN_ADDRESS },
            'reward.type': RewardTypesEnum.SPICE,
            'reward.receiverAddress': { $ne: UNKNOWN_ADDRESS },
            'reward.paid': false,
        } as FilterQuery<IGoldenEgg>;

        return goldenEggModel
            .aggregate([
                { $match: query },
                {
                    $group: {
                        _id: { openedByUserAddress: '$openedByUserAddress' },
                        userAddress: { $first: '$openedByUserAddress' },
                        count: {
                            $sum: 1,
                        },
                        reward: {
                            $sum: {
                                $multiply: ['$reward.amount', '$reward.multiplier'],
                            },
                        },
                    },
                },
                {
                    $lookup: {
                        from: 'hunt-cheats',
                        as: 'cheats',
                        let: {
                            userAddress: '$userAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$userAddress', '$userAddress'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    userAddress: { $first: '$userAddress' },
                                    reasons: { $push: '$reason' },
                                    cheatIds: { $push: '$_id' },
                                    submittedCheatsCount: { $sum: { $toInt: '$submitted' } },
                                },
                            },
                        ],
                    },
                },
                {
                    $lookup: {
                        from: 'ducksinhunts',
                        as: 'ducks',
                        let: {
                            userAddress: '$userAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$userAddress', '$owner'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    count: {
                                        $sum: 1,
                                    },
                                },
                            },
                        ],
                    },
                },
                {
                    $match: {
                        $and: [
                            {
                                $or: [
                                    {
                                        'cheats.0.submittedCheatsCount': { $eq: 0 },
                                    },
                                    {
                                        cheats: { $size: 0 },
                                    },
                                ],
                            },
                            {
                                'ducks.0.count': { $gte: 1 },
                            },
                        ],
                    },
                },
                { $sort: { count: -1, userAddress: -1 } },
            ])
            .exec();
    },

    async getOpenedEggsAddressesByPeriod({ from, to }: IDateParams): Promise<IOpenedEggsInfoByAddress[]> {
        const query = getEggsFilterQuery({ from, to });
        query.opened = true;
        query.openedByUserAddress = { $ne: UNKNOWN_ADDRESS };

        return goldenEggModel
            .aggregate([
                { $match: query },
                {
                    $group: {
                        _id: { openedByUserAddress: '$openedByUserAddress' },
                        userAddress: { $first: '$openedByUserAddress' },
                        count: {
                            $sum: 1,
                        },
                        reward: {
                            $sum: {
                                $multiply: ['$reward.amount', '$reward.multiplier'],
                            },
                        },
                    },
                },
                {
                    $lookup: {
                        from: 'hunt-cheats',
                        as: 'cheats',
                        let: {
                            userAddress: '$userAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$userAddress', '$userAddress'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    userAddress: { $first: '$userAddress' },
                                    submittedCheatsCount: { $sum: { $toInt: '$submitted' } },
                                },
                            },
                        ],
                    },
                },
                { $sort: { count: -1, userAddress: -1 } },
            ])
            .exec();
    },

    async getOpenedEggsCalendar({ from, to }: IDateParams): Promise<IOpenedEggsStatsByDate[]> {
        const query = getEggsFilterQuery({ from, to });
        query.opened = true;
        query.openedByUserAddress = { $ne: UNKNOWN_ADDRESS };
        query['reward.type'] = RewardTypesEnum.SPICE;
        query['reward.receiverAddress'] = { $ne: UNKNOWN_ADDRESS };

        return goldenEggModel
            .aggregate([
                { $match: query },
                {
                    $lookup: {
                        from: 'hunt-cheats',
                        as: 'cheats',
                        let: {
                            openedByUserAddress: '$openedByUserAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$openedByUserAddress', '$userAddress'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    submittedCheatsCount: { $sum: { $toInt: '$submitted' } },
                                },
                            },
                        ],
                    },
                },
                {
                    $match: {
                        $or: [
                            {
                                'cheats.0.submittedCheatsCount': { $eq: 0 },
                            },
                            {
                                cheats: { $size: 0 },
                            },
                        ],
                    },
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: '%Y-%m-%d',
                                date: '$openedAt',
                            },
                        },
                        date: {
                            $first: '$openedAt',
                        },
                        count: {
                            $sum: 1,
                        },
                        reward: {
                            $sum: {
                                $multiply: ['$reward.amount', '$reward.multiplier'],
                            },
                        },
                    },
                },

                {
                    $sort: {
                        date: 1,
                    },
                },
            ])
            .exec();
    },

    async getAddressOpenedEggsCalendar(address: string): Promise<IOpenedEggsStatsByDate[]> {
        const query = {
            'opened': true,
            'openedByUserAddress': address,
            'reward.type': RewardTypesEnum.SPICE,
            'reward.receiverAddress': { $ne: UNKNOWN_ADDRESS },
        } as FilterQuery<IGoldenEgg>;

        return goldenEggModel
            .aggregate([
                { $match: query },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: '%Y-%m-%d',
                                date: '$openedAt',
                            },
                        },
                        date: {
                            $first: '$openedAt',
                        },
                        count: {
                            $sum: 1,
                        },
                        notPaidEggsCount: {
                            $sum: {
                                $cond: [{ $eq: ['$reward.paid', true] }, 0, 1],
                            },
                        },
                        notPaidEggsReward: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$reward.paid', true] },
                                    0,
                                    { $multiply: ['$reward.amount', '$reward.multiplier'] },
                                ],
                            },
                        },
                        reward: {
                            $sum: { $multiply: ['$reward.amount', '$reward.multiplier'] },
                        },
                    },
                } as any,

                {
                    $sort: {
                        date: 1,
                    },
                },
            ])
            .exec();
    },

    async getOpenedForPaymentJob({ from, to }: IDateParams): Promise<IGoldenEgg[]> {
        const query = getEggsFilterQuery({ from, to });
        query.opened = true;
        query.openedByUserAddress = { $ne: UNKNOWN_ADDRESS };
        query['reward.paid'] = false;
        query['reward.type'] = RewardTypesEnum.SPICE;
        query['reward.receiverAddress'] = { $ne: UNKNOWN_ADDRESS };
        query.blockedAt = null;

        return goldenEggModel
            .aggregate([
                { $match: query },
                {
                    $lookup: {
                        from: 'hunt-cheats',
                        as: 'cheats',
                        let: {
                            openedByUserAddress: '$openedByUserAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$openedByUserAddress', '$userAddress'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    submittedCheatsCount: { $sum: { $toInt: '$submitted' } },
                                },
                            },
                        ],
                    },
                },
                {
                    $lookup: {
                        from: 'ducksinhunts',
                        as: 'ducks',
                        let: {
                            openedByUserAddress: '$openedByUserAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$openedByUserAddress', '$owner'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    count: {
                                        $sum: 1,
                                    },
                                },
                            },
                        ],
                    },
                },
                {
                    $match: {
                        $and: [
                            {
                                $or: [
                                    {
                                        'cheats.0.submittedCheatsCount': { $eq: 0 },
                                    },
                                    {
                                        cheats: { $size: 0 },
                                    },
                                ],
                            },
                            {
                                'ducks.0.count': { $gte: 1 },
                            },
                        ],
                    },
                },
            ])
            .exec();
    },

    async getOpenedByAddressForPayment(address: string): Promise<IGoldenEgg[]> {
        const query = {} as any;
        query.opened = true;
        query.openedByUserAddress = address;
        query['reward.paid'] = false;
        query['reward.type'] = RewardTypesEnum.SPICE;
        query['reward.receiverAddress'] = { $ne: UNKNOWN_ADDRESS };
        query.blockedAt = null;

        return goldenEggModel
            .aggregate([
                { $match: query },
                {
                    $lookup: {
                        from: 'hunt-cheats',
                        as: 'cheats',
                        let: {
                            openedByUserAddress: '$openedByUserAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$openedByUserAddress', '$userAddress'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    submittedCheatsCount: { $sum: { $toInt: '$submitted' } },
                                },
                            },
                        ],
                    },
                },
                {
                    $lookup: {
                        from: 'ducksinhunts',
                        as: 'ducks',
                        let: {
                            openedByUserAddress: '$openedByUserAddress',
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [{ $eq: ['$$openedByUserAddress', '$owner'] }],
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: { userAddress: '$userAddress' },
                                    count: {
                                        $sum: 1,
                                    },
                                },
                            },
                        ],
                    },
                },
                {
                    $match: {
                        $and: [
                            {
                                $or: [
                                    {
                                        'cheats.0.submittedCheatsCount': { $eq: 0 },
                                    },
                                    {
                                        cheats: { $size: 0 },
                                    },
                                ],
                            },
                            {
                                'ducks.0.count': { $gte: 1 },
                            },
                        ],
                    },
                },
            ])
            .exec();
    },

    async getOpenedEggsByAddressCount({
        userAddress,
        from,
        to,
    }: {
        userAddress: string;
    } & IDateParams): Promise<number> {
        const query = getEggsFilterQuery({ from, to });
        query.opened = true;
        query.openedByUserAddress = userAddress;
        query.blockedAt = null;

        return goldenEggModel.count(query).lean();
    },

    async getNotPaidEggsCountByAddress({
        userAddress,
    }: {
        userAddress: string;
    } & IDateParams): Promise<IGoldenEgg[]> {
        return goldenEggModel
            .count({
                'openedByUserAddress': userAddress,
                'reward.paid': false,
                'blockedAt': null,
            })
            .lean();
    },

    async getUserPaidRewards({
        userAddress,
    }: {
        userAddress: string;
    } & IDateParams) {
        return goldenEggModel
            .aggregate([
                {
                    $match: {
                        $expr: {
                            $and: [{ $eq: [userAddress, '$openedByUserAddress'] }, { $eq: [true, '$reward.paid'] }],
                        },
                    },
                },
                {
                    $group: {
                        _id: { openedByUserAddress: '$openedByUserAddress' },
                        userAddress: { $first: '$openedByUserAddress' },
                        count: {
                            $sum: 1,
                        },
                        reward: {
                            $sum: {
                                $multiply: ['$reward.amount', '$reward.multiplier'],
                            },
                        },
                    },
                },
            ])
            .exec();
    },

    async getOpenedEggsByDevice(deviceId: string): Promise<IGoldenEgg[]> {
        return goldenEggModel.find({ openedByDeviceId: deviceId, blockedAt: null }).sort({ openedAt: -1 }).lean();
    },

    async getDeletedEggsByAddress(userAddress: string): Promise<IDeletedEgg[]> {
        return mongoService
            .getMongoose()
            .connection.collection<IDeletedEgg>('deleted-eggs')
            .find({ openedByUserAddress: userAddress })
            .sort({ openedAt: -1 })
            .toArray();
    },

    async getDeletedEggsByDevice(deviceId: string): Promise<IGoldenEgg[]> {
        return mongoService
            .getMongoose()
            .connection.collection<IDeletedEgg>('deleted-eggs')
            .find({ openedByDeviceId: deviceId })
            .sort({ openedAt: -1 })
            .toArray();
    },

    async getOpenedFreeEggsByDevice(deviceId: string): Promise<IGoldenEgg[]> {
        return goldenEggModel
            .find({ openedByUserAddress: UNKNOWN_ADDRESS, openedByDeviceId: deviceId, blockedAt: null })
            .sort({ openedAt: -1 })
            .lean();
    },

    async getOpenedByUser({
        address,
        deviceId,
        filters,
    }: {
        address: string;
        deviceId?: string;
        filters?: FilterQuery<IGoldenEgg>;
    }): Promise<IGoldenEgg[]> {
        if (address !== UNKNOWN_ADDRESS) {
            return goldenEggModel
                .find({
                    $and: [
                        filters ?? {},
                        {
                            $or: [
                                { openedByUserAddress: address },
                                { openedByUserAddress: UNKNOWN_ADDRESS, openedByDeviceId: deviceId },
                            ],
                        },
                    ],
                })
                .sort({ openedAt: -1 })
                .lean()
                .exec();
        }

        return goldenEggModel
            .find({
                $and: [filters ?? {}, { openedByDeviceId: deviceId }],
            })
            .sort({ openedAt: -1 })
            .lean()
            .exec();
    },

    async getUnopenedMarketingEggs(): Promise<IGoldenEgg[]> {
        return goldenEggModel.find({ marketing: true, opened: false }).lean().exec();
    },

    async wasOpened(name: string): Promise<boolean> {
        const found = await goldenEggModel.findOne({ 'opened': true, 'reward.meta.name': name }).lean();

        return found != null;
    },

    async getOpenedTodayRewardByName(name: string): Promise<IGoldenEgg> {
        const egg = await goldenEggModel
            .findOne({
                'opened': true,
                'reward.meta.name': name,
                'openedAt': {
                    $gte: dayjs().startOf('day').toDate(),
                },
            })
            .lean();

        return egg;
    },

    async openEgg(data: {
        eggId: string;
        reward: TReward;
        userLocation?: TLocation;
        eggLocation: TLocation;
        deviceId: string;
        address: string;
        ropeUsed?: boolean;
    }): Promise<TReward & { _id: string }> {
        if (isReadonly()) {
            return;
        }
        const { eggId, eggLocation, userLocation, deviceId, reward, address, ropeUsed = false } = data;

        log('[SAVE_OPEN_EGG]', data.eggId, data.reward?.amount);

        const egg = await goldenEggModel
            .findOneAndUpdate(
                { eggId },
                {
                    $set: {
                        reward,
                        opened: true,
                        openedAt: new Date(),
                        openedEggLocation: eggLocation,
                        openedUserLocation: userLocation,
                        openedByDeviceId: deviceId,
                        openedByUserAddress: address,
                        ropeUsed,
                    },
                },
                { new: true },
            )
            .exec();
        return egg.reward as TReward & { _id: string };
    },

    async setVirtualLocations(eggId: string, virtualLocations: TLocation[]): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await goldenEggModel.updateOne(
            { eggId },
            {
                $set: {
                    virtualLocations,
                    virtualLocationsMultiPoint: {
                        type: LocationTypesEnum.MultiPoint,
                        coordinates: virtualLocations.map((location) => location.coordinates),
                    },
                },
            },
        );
    },

    async getLeaderboard({ level, socialNetwork, limit = 100 }: ILeaderboardParams = {}) {
        return goldenEggModel.aggregate<ILeaderboardItem>(
            [
                {
                    $match: {
                        opened: { $eq: true },
                        blockedAt: null as any,
                    },
                },
                {
                    $group: {
                        _id: '$openedByUserAddress',
                        eggs: { $sum: 1 },
                    },
                },
                {
                    $lookup: {
                        from: 'hunt-users',
                        localField: '_id',
                        foreignField: 'address',
                        as: 'users',
                    },
                },
                {
                    $match: {
                        ...(typeof level === 'number' ? { 'users.level': { $eq: level } } : {}),
                        ...(socialNetwork ? { 'users.socials.type': { $eq: socialNetwork } } : {}),
                    },
                },
                {
                    $project: {
                        _id: 0,
                        address: '$_id',
                        eggs: 1,
                        level: {
                            $ifNull: [{ $first: '$users.level' }, { $literal: 0 }],
                        },
                        userName: {
                            $let: {
                                vars: {
                                    socialNetwork: {
                                        $first: {
                                            $filter: {
                                                input: { $first: '$users.socials' },
                                                as: 'socialNetwork',
                                                cond: socialNetwork
                                                    ? { $eq: ['$$socialNetwork.type', socialNetwork] }
                                                    : {},
                                            },
                                        },
                                    },
                                },
                                in: '$$socialNetwork.userName',
                            },
                        },
                    },
                },
                {
                    $sort: {
                        eggs: -1,
                        level: -1,
                    },
                },
                { $limit: limit },
            ],
            {
                allowDiskUse: true,
            },
        );
    },

    async attachUserAddressToEggs(userAddress: string, deviceId: string): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await goldenEggModel.updateMany(
            {
                'opened': true,
                'openedByUserAddress': UNKNOWN_ADDRESS,
                'openedByDeviceId': deviceId,
                'reward.receiverAddress': UNKNOWN_ADDRESS,
            },
            {
                'openedByUserAddress': userAddress,
                'reward.receiverAddress': userAddress,
                'userAddressAttachedAt': new Date(),
            },
        );
        await goldenEggModel.updateMany(
            {
                opened: true,
                openedByUserAddress: UNKNOWN_ADDRESS,
                openedByDeviceId: deviceId,
            },
            {
                openedByUserAddress: userAddress,
                userAddressAttachedAt: new Date(),
            },
        );
    },

    async setPaidTrue(eggIds: string[]): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await goldenEggModel.updateMany({ _id: { $in: eggIds } }, { $set: { 'reward.paid': true } }).exec();
    },

    async unblockUserEggs(userAddress: string): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await goldenEggModel.updateMany({ openedByUserAddress: userAddress }, { $set: { blockedAt: null } }).exec();
    },

    async setBlockedEggs(userAddresses: string[]): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await goldenEggModel
            .updateMany({ openedByUserAddress: { $in: userAddresses } }, { $set: { blockedAt: new Date() } })
            .exec();
    },

    async setRopeUsage(eggId: string, userAddress: string): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await goldenEggModel
            .findOneAndUpdate({ eggId }, { $set: { ropeUsed: true, ropedByUserAddress: userAddress } })
            .lean()
            .exec();
    },

    async getDuckCollectedOwnEggsCount(duck: { assetId: string; owner: string }) {
        return goldenEggModel
            .countDocuments({
                createdByDuckId: duck.assetId,
                opened: true,
                createdByUserAddress: duck.owner,
                openedByUserAddress: duck.owner,
            })
            .exec();
    },

    async getDuckStolenEggsCount(duck: { assetId: string; owner: string }) {
        return goldenEggModel
            .countDocuments({
                createdByDuckId: duck.assetId,
                opened: true,
                createdByUserAddress: duck.owner,
                openedByUserAddress: { $ne: duck.owner },
            })
            .exec();
    },

    async getDuckCollectedReward(duck: { assetId: string; owner: string }): Promise<number> {
        const [{ totalReward } = { totalReward: 0 }] = await goldenEggModel.aggregate([
            {
                $match: {
                    'reward.paid': { $eq: true },
                    'opened': { $eq: true },
                    'createdByDuckId': { $eq: duck.assetId },
                    'createdByUserAddress': { $eq: duck.owner },
                    'openedByUserAddress': { $eq: duck.owner },
                },
            },
            {
                $group: {
                    _id: null,
                    totalReward: {
                        $sum: '$reward.amount',
                    },
                },
            },
        ]);

        return totalReward;
    },

    async getDuckProductivityByGenotype(): Promise<Array<{ genotype: string; productivity: number }>> {
        return goldenEggModel.aggregate([
            {
                $match: {
                    'opened': { $eq: true },
                    'createdByDuckGenotype': { $ne: null },
                    'reward.paid': { $eq: true },
                },
            },
            {
                $group: {
                    _id: {
                        genotype: '$createdByDuckGenotype',
                        month: { $month: '$openedAt' },
                        year: { $year: '$openedAt' },
                    },
                    reward: { $avg: '$reward.amount' },
                },
            },
            {
                $group: {
                    _id: '$_id.genotype',
                    productivity: {
                        $avg: '$reward',
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    genotype: '$_id',
                    productivity: 1,
                },
            },
        ]);
    },
};

export default goldenEggRepository;
