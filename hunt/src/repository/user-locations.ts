import type { TUserLocation, TUserLocationMeta } from '../config/types';
import { UNKNOWN_ADDRESS } from '../constants';
import { UserCurrentLocationModel, deviceAddressModel, userLocationModel } from '../database';
import type { DeviceLocation } from '../types';
import { isReadonly } from '../utils';

const userLocationsRepository = {
    async create(userLocation: TUserLocation): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await userLocationModel.create(userLocation);
        await UserCurrentLocationModel.updateOne(
            { address: userLocation.address, deviceId: userLocation.deviceId },
            { $set: userLocation },
            { upsert: true },
        ).exec();
    },

    async getBySpeed(speed: number): Promise<TUserLocation[]> {
        const points = await userLocationModel
            .find({
                'meta.speed30m': { $gt: speed, $ne: Infinity },
            })
            .lean()
            .exec();

        const deviceAddresses = await deviceAddressModel.find({});
        const deviceAddressesMap = new Map<string, string>();

        deviceAddresses.forEach(({ userAddress, deviceId }) => {
            deviceAddressesMap.set(deviceId, userAddress);
        });

        return points.reduce((finalPoints: TUserLocation[], point) => {
            if (point.location.coordinates[0] !== 0 && point.location.coordinates[1] !== 0) {
                return finalPoints;
            }
            if (point.address === UNKNOWN_ADDRESS) {
                const deviceAddress = deviceAddressesMap.get(point.deviceId);
                if (deviceAddress) {
                    point.address = deviceAddress;
                }
            }

            finalPoints.push(point);

            return finalPoints;
        }, []);
    },

    async getLastActiveUsers(): Promise<DeviceLocation[]> {
        return UserCurrentLocationModel.aggregate(
            [
                { $sort: { createdAt: -1 } },
                { $limit: 300 },
                {
                    $project: {
                        _id: '$deviceId',
                        address: 1,
                        location: 1,
                    },
                },
                {
                    $lookup: {
                        from: 'goldeneggs',
                        let: {
                            lat: {
                                $arrayElemAt: ['$location.coordinates', 0],
                            },
                            long: {
                                $arrayElemAt: ['$location.coordinates', 1],
                            },
                        },
                        pipeline: [
                            {
                                $match: {
                                    opened: false,
                                    validTill: {
                                        $gt: new Date(),
                                    },
                                    //eslint-disable-next-line @typescript-eslint/no-explicit-any
                                } as any,
                            },
                            {
                                $unwind: {
                                    path: '$virtualLocations',
                                },
                            },
                            {
                                $project: {
                                    eggLat: {
                                        $arrayElemAt: ['$virtualLocations.coordinates', 0],
                                    },
                                    eggLong: {
                                        $arrayElemAt: ['$virtualLocations.coordinates', 1],
                                    },
                                },
                            },
                            {
                                $project: {
                                    distance: {
                                        $sqrt: {
                                            $abs: {
                                                $add: [
                                                    {
                                                        $subtract: ['$$lat', '$eggLat'],
                                                    },
                                                    {
                                                        $subtract: ['$$long', '$eggLong'],
                                                    },
                                                ],
                                            },
                                        },
                                    },
                                },
                            },
                            {
                                $match: {
                                    distance: {
                                        $lt: 0.045, // ~5 km
                                    },
                                },
                            },
                            {
                                $group: {
                                    _id: null,
                                    eggNearCount: {
                                        $sum: 1,
                                    },
                                },
                            },
                        ],
                        as: 'nearestResult',
                    },
                },
                {
                    $match: {
                        'nearestResult.2': {
                            $exists: false,
                            //eslint-disable-next-line @typescript-eslint/no-explicit-any
                        } as any,
                    },
                },
                {
                    $project: {
                        deviceId: '$_id',
                        address: true,
                        location: true,
                    },
                },
            ],
            { allowDiskUse: true },
        ).exec();
    },

    async getUserLocationsFromTime(
        address: string,
        deviceId: string,
        timeStart: Date,
        timeEnd: Date,
    ): Promise<TUserLocation[] | null> {
        if (address === UNKNOWN_ADDRESS && deviceId) {
            return userLocationModel
                .find(
                    {
                        deviceId: deviceId,
                        createdAt: {
                            $lte: timeEnd,
                            $gte: timeStart,
                        },
                    },
                    null,
                    { sort: { createdAt: -1 } },
                )
                .lean()
                .exec();
        }

        return userLocationModel
            .find(
                {
                    address: address,
                    createdAt: {
                        $lte: timeEnd,
                        $gte: timeStart,
                    },
                },
                null,
                { sort: { createdAt: -1 } },
            )
            .lean()
            .exec();
    },

    async getUserLocationsWithoutMeta({
        limit,
        since,
    }: {
        limit: number;
        since: Date;
    }): Promise<TUserLocation[] | null> {
        return userLocationModel
            .find(
                {
                    meta: null,
                    createdAt: {
                        $gte: since,
                    },
                },
                null,
                { sort: { createdAt: -1 }, limit },
            )
            .lean()
            .exec();
    },

    async setMetaForUserLocation(id: string, meta: TUserLocationMeta): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await userLocationModel.findOneAndUpdate({ _id: id }, { meta: meta }, { new: true }).lean().exec();
    },

    async getUsersLastLocationByAddresses(addresses: string[]): Promise<TUserLocation[]> {
        return UserCurrentLocationModel.aggregate([
            //eslint-disable-next-line @typescript-eslint/no-explicit-any
            { $match: { address: { $in: addresses as any } } },
            { $sort: { createdAt: -1 } },
            {
                $group: {
                    _id: '$address',
                    address: { $first: '$address' },
                    deviceId: { $first: '$deviceId' },
                    createdAt: { $first: '$createdAt' },
                    location: { $first: '$location' },
                    signature: { $first: '$signature' },
                    distanceFromLast: { $first: '$distanceFromLast' },
                    speed: { $first: '$speed' },
                },
            },
        ]).exec();
    },

    async getUserLastLocation(address: string, deviceId?: string): Promise<TUserLocation | null> {
        if (address === UNKNOWN_ADDRESS && deviceId) {
            return UserCurrentLocationModel.findOne({ deviceId: deviceId }, null, { sort: { createdAt: -1 } })
                .lean()
                .exec();
        }

        return UserCurrentLocationModel.findOne({ address: address }, null, { sort: { createdAt: -1 } })
            .lean()
            .exec();
    },
};

export default userLocationsRepository;
