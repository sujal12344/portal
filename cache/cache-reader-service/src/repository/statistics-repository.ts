import { PipelineStage } from 'mongoose';
import {
    AuctionModel,
    BreedingsModel,
    HatchesModel,
    NftOwnershipModel,
    RebirthsModel,
    RichlistModel,
} from '../../../cache-common/models';
import { RichlistProps } from '../../../cache-common/models/richlist';
import MergedItemsModel, { MergedItems } from '../../../cache-common/models/mergedItems';
import { joinSingle } from '../utils/aggregate-helpers';
import { MarketplaceDailyStatistics, MarketplaceStatisticsResult } from '../types/statistics';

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
        const breedings = await BreedingsModel.aggregate(agg).catch((err) => console.error(err));
        const hatches = await HatchesModel.aggregate(agg).catch((err) => console.error(err));
        const rebirths = await RebirthsModel.aggregate(agg).catch((err) => console.error(err));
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

    async fetchMarketplaceStatistics(): Promise<MarketplaceStatisticsResult[]> {
        const now = Date.now();
        const last24hDate = now - 24 * 60 * 60 * 1000;
        const lastMonthDate = now - 30 * 24 * 60 * 60 * 1000;

        const stats = await AuctionModel.aggregate([
            ...joinSingle({ from: 'nfts', to: 'nfts', on: '$assetId=nfts.assetId' }),
            {
                $facet: {
                    allTime: [
                        {
                            $group: {
                                _id: { type: '$nfts.type', status: '$status' },
                                count: { $sum: 1 },
                            },
                        },
                        {
                            $group: {
                                _id: '$_id.type',
                                data: {
                                    $push: {
                                        k: '$_id.status',
                                        v: '$count',
                                    },
                                },
                                total: { $sum: '$count' },
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                type: '$_id',
                                stats: {
                                    $mergeObjects: [{ created: '$total' }, { $arrayToObject: '$data' }],
                                },
                            },
                        },
                    ],
                    lastMonth: [
                        { $match: { startedAt: { $gte: lastMonthDate } } },
                        {
                            $group: {
                                _id: { type: '$nfts.type', status: '$status' },
                                count: { $sum: 1 },
                            },
                        },
                        {
                            $group: {
                                _id: '$_id.type',
                                data: {
                                    $push: {
                                        k: '$_id.status',
                                        v: '$count',
                                    },
                                },
                                total: { $sum: '$count' },
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                type: '$_id',
                                stats: {
                                    $mergeObjects: [{ created: '$total' }, { $arrayToObject: '$data' }],
                                },
                            },
                        },
                    ],
                    last24h: [
                        { $match: { startedAt: { $gte: last24hDate } } },
                        {
                            $group: {
                                _id: { type: '$nfts.type', status: '$status' },
                                count: { $sum: 1 },
                            },
                        },
                        {
                            $group: {
                                _id: '$_id.type',
                                data: {
                                    $push: {
                                        k: '$_id.status',
                                        v: '$count',
                                    },
                                },
                                total: { $sum: '$count' },
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                type: '$_id',
                                stats: {
                                    $mergeObjects: [{ created: '$total' }, { $arrayToObject: '$data' }],
                                },
                            },
                        },
                    ],
                },
            },
        ]);
        return stats[0];
    },

    async fetchMarketplaceStatisticsDaily(sinceTimestamp?: number): Promise<MarketplaceDailyStatistics[]> {
        const matchStage: any = {};
        if (sinceTimestamp) {
            matchStage.startedAt = { $gte: sinceTimestamp };
        }

        const stats = await AuctionModel.aggregate([
            ...joinSingle({ from: 'nfts', to: 'nfts', on: '$assetId=nfts.assetId' }),
            { $match: matchStage },
            {
                $project: {
                    date: {
                        $dateToString: { format: '%Y-%m-%d', date: { $toDate: '$startedAt' } },
                    },
                    type: '$nfts.type',
                },
            },
            {
                $group: {
                    _id: { type: '$type', date: '$date' },
                    count: { $sum: 1 },
                },
            },
            {
                $group: {
                    _id: '$_id.type',
                    data: {
                        $push: {
                            date: '$_id.date',
                            count: '$count',
                        },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    type: '$_id',
                    data: 1,
                },
            },
        ]);

        return stats;
    },
};

export default statisticsRepository;
