import { PipelineStage } from 'mongoose';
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
        const agg: PipelineStage[] = [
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
                    count: {
                        $sum: 1,
                    },
                },
            },
            {
                $project: {
                    _id: 1,
                    date: 1,
                    count: 1,
                },
            },
            {
                $sort: {
                    _id: 1,
                },
            },
        ];
        const breedings = await BreedingsModel.aggregate(agg).catch((err) => console.log(err));
        const hatches = await HatchesModel.aggregate(agg).catch((err) => console.log(err));
        const rebirths = await RebirthsModel.aggregate(agg).catch((err) => console.log(err));
        return {
            rebirths,
            hatches,
            breedings,
        };
    },
};

export default statisticsRepository;
