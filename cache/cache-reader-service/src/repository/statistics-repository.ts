import { PipelineStage } from 'mongoose';
import {
    BreedingsModel,
    HatchesModel,
    NftOwnership,
    NftOwnershipModel,
    RebirthsModel,
    RichlistModel,
} from '../../../cache-common/models';
import { RichlistProps } from '../../../cache-common/models/richlist';
import MergedItemsModel, { MergedItems } from '../../../cache-common/models/mergedItems';

const statisticsRepository = {
    async getTotalValuesInternal(
        from: Date,
        to: Date,
        type: string,
    ): Promise<{
        breedingCount: number;
        hatchesCount: number;
        rebirthsCount: number;
    } | null> {
        const match = {
            assetType: type,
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

    async getTotalValues(
        from: Date,
        to: Date,
    ): Promise<{
        breedingCount: number;
        hatchesCount: number;
        rebirthsCount: number;
    } | null> {
        return this.getTotalValuesInternal(from, to, 'DUCK');
    },
    async getTotalValuesTRTL(
        from: Date,
        to: Date,
    ): Promise<{
        breedingCount: number;
        hatchesCount: number;
        rebirthsCount: number;
    } | null> {
        return this.getTotalValuesInternal(from, to, 'TRTL');
    },
    async getTotalValuesCANI(
        from: Date,
        to: Date,
    ): Promise<{
        breedingCount: number;
        hatchesCount: number;
        rebirthsCount: number;
    } | null> {
        return this.getTotalValuesInternal(from, to, 'CANI');
    },

    async getTimeSeriesInternal(from: Date, to: Date, type: string): Promise<any> {
        const agg: PipelineStage[] = [
            {
                $match: {
                    timestamp: {
                        $gte: from,
                        $lt: to,
                    },
                    assetType: type,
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

    async getTimeSeries(from: Date, to: Date): Promise<any> {
        return this.getTimeSeriesInternal(from, to, 'DUCK');
    },
    async getTimeSeriesTRTL(from: Date, to: Date): Promise<any> {
        return this.getTimeSeriesInternal(from, to, 'TRTL');
    },
    async getTimeSeriesCANI(from: Date, to: Date): Promise<any> {
        return this.getTimeSeriesInternal(from, to, 'CANI');
    },

    async fetchRichlist(): Promise<RichlistProps[]> {
        return RichlistModel.find().exec();
    },

    async fetchMergedItems(): Promise<MergedItems[]> {
        return MergedItemsModel.find().exec();
    },

    async fetchUniqueOwners(): Promise<number> {
        const uniqueOwners = await NftOwnershipModel.distinct('owner').exec();
        return uniqueOwners.length;
    },
};

export default statisticsRepository;
