import { BreedingsModel, HatchesModel, RebirthsModel } from '../../../cache-common/models';

const statisticsRepository = {
    async getTotalValues(
        from: Date,
        to: Date,
    ): Promise<{
        breedingCount: number;
        hatchesCount: number;
        rebirthsCount: number;
    } | null> {
        const match = {
            assetType: 'DUCK',
            timestamp: {
                $gte: from,
                $lt: to,
            },
        };
        const breedingCount = await BreedingsModel.find(match).count().lean();
        const hatchesCount = await HatchesModel.find(match).count().lean();
        const rebirthsCount = await RebirthsModel.find(match).count().lean();

        return { breedingCount, hatchesCount, rebirthsCount };
    },

    async getTimeSeries(from: Date, to: Date): Promise<any> {
        const data = await BreedingsModel.aggregate([
            {
                $match: {
                    timestamp: {
                        $gte: from,
                        $lt: to,
                    },
                    assetType: 'DUCK',
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$timestamp',
                        },
                    },
                    date: {
                        $first: {
                            $dateToString: {
                                format: '%Y-%m-%d',
                                date: '$timestamp',
                            },
                        },
                    },
                    breedingCount: {
                        $sum: 1,
                    },
                },
            },
            {
                $lookup: {
                    from: 'hatches',
                    as: 'hatchesData',
                    let: {
                        breedingDate: '$date',
                    },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        {
                                            $eq: ['$assetType', 'DUCK'],
                                        },
                                    ],
                                },
                            },
                        },
                        {
                            $group: {
                                _id: {
                                    $dateToString: {
                                        format: '%Y-%m-%d',
                                        date: '$timestamp',
                                    },
                                },
                                date: {
                                    $first: {
                                        $dateToString: {
                                            format: '%Y-%m-%d',
                                            date: '$timestamp',
                                        },
                                    },
                                },
                                hatchesCount: {
                                    $sum: 1,
                                },
                            },
                        },
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        {
                                            $eq: ['$date', '$$breedingDate'],
                                        },
                                    ],
                                },
                            },
                        },
                    ],
                },
            },
            {
                $lookup: {
                    from: 'rebirths',
                    as: 'rebirthsData',
                    let: {
                        breedingDate: '$date',
                    },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        {
                                            $eq: ['$assetType', 'DUCK'],
                                        },
                                    ],
                                },
                            },
                        },
                        {
                            $group: {
                                _id: {
                                    $dateToString: {
                                        format: '%Y-%m-%d',
                                        date: '$timestamp',
                                    },
                                },
                                date: {
                                    $first: {
                                        $dateToString: {
                                            format: '%Y-%m-%d',
                                            date: '$timestamp',
                                        },
                                    },
                                },
                                rebirthsCount: {
                                    $sum: 1,
                                },
                            },
                        },
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        {
                                            $eq: ['$date', '$$breedingDate'],
                                        },
                                    ],
                                },
                            },
                        },
                    ],
                },
            },
            {
                $project: {
                    _id: 1,
                    date: 1,
                    breedingCount: 1,
                    hatchesCount: {
                        $getField: {
                            field: 'hatchesCount',
                            input: { $first: '$hatchesData' },
                        },
                    },
                    rebirthsCount: {
                        $getField: {
                            field: 'rebirthsCount',
                            input: { $first: '$rebirthsData' },
                        },
                    },
                },
            },
            {
                $sort: {
                    _id: 1,
                },
            },
        ]).catch((err) => console.log(err));
        return data;
    },
};

export default statisticsRepository;
