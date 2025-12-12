import { TransactionDetailsModel, type TransactionDetails } from '../../../cache-common/models';
import { InvokeTransactionParams } from '../../../cache-common/types';
import { Pagination, Sort } from '../types';
import { TransactionDetailsProperPagination } from '../types/internal-entities';
import { order, paginateNew } from '../utils/aggregate-helpers';
import { configService } from '../../../cache-common/ConfigService';

const EXCLUDE = {
    '_id': false,
    '__v': false,
    'assetUpdates._id': false,
    'assetUpdates.after._id': false,
    'balanceUpdates._id': false,
    'dataEntryUpdates._id': false,
    'invoke._id': false,
    'invoke.payments._id': false,
    'invoke.subCalls._id': false,
    'invoke.subCalls.payments._id': false,
};

const DUCK_INCUBATOR_DAPP_ADDRESS = configService.getValue('DUCK_INCUBATOR_DAPP_ADDRESS');
const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const DUCK_FARMING_DAPP_ADDRESS = configService.getValue('DUCK_FARMING_DAPP_ADDRESS');
const DUCK_REBIRTH_DAPP_ADDRESS = configService.getValue('DUCK_REBIRTH_DAPP_ADDRESS');
const MEGA_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('MEGA_DUCK_HOUSE_DAPP_ADDRESS');
const DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('DUCK_HOUSE_DAPP_ADDRESS');
const RENT_DAPP_ADDRESS = configService.getValue('RENT_DAPP_ADDRESS');
const NEW_HUNT_DAPP_ADDRESS = configService.getValue('NEW_HUNT_DAPP_ADDRESS');
const MANTLE_DAPP_ADDRESS = configService.getValue('MANTLE_DAPP_ADDRESS');
const WEARABLES_DAPP_ADDRESS = configService.getValue('WEARABLES_DAPP_ADDRESS');

const transactionsRepository = {
    async getTransaction(txId: string): Promise<TransactionDetails | null> {
        return TransactionDetailsModel.findOne({ txId }, EXCLUDE).lean().exec();
    },

    async getTransactionExistence(txId: string): Promise<boolean> {
        const exist = await TransactionDetailsModel.exists({ txId }).lean().exec();

        return !!exist;
    },

    async getInvokeScripts(
        { dApp, sender, functionName, txId, from, to, limit = 100 }: InvokeTransactionParams,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<TransactionDetailsProperPagination[]> {
        const { page = 1, size = 16 } = pagination ?? {};

        const query: any = {
            type: 'invoke_script',
        };
        if (dApp?.length) query['invoke.dApp'] = { $in: dApp };
        if (functionName?.length) query['invoke.functionName'] = { $in: functionName };
        if (txId?.length) query.txId = { $in: txId };
        if (sender) query.sender = sender;

        if (from || to) {
            query.timestamp = {};
            if (from) query.timestamp.$gte = from;
            if (to) query.timestamp.$lte = to;
        }

        return TransactionDetailsModel.aggregate([
            { $match: query },
            {
                $project: {
                    'assetUpdates': 0,
                    'balanceUpdates._id': 0,
                    'dataEntryUpdates._id': 0,
                    'invoke.subCalls': 0,
                    '__v': 0,
                    '_id': 0,
                },
            },
            ...order(sort),
            { $limit: limit },
            ...paginateNew({ page, size }),
        ]).exec();
    },

    async fetchWalletsWithNftsCreationCount(): Promise<{
        allTime: { functionName: string; dApp: string; count: number }[];
        lastMonth: { functionName: string; dApp: string; count: number }[];
        last24h: { functionName: string; dApp: string; count: number }[];
    }> {
        const now = new Date();
        const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const lastMonth = new Date(now);
        lastMonth.setMonth(lastMonth.getMonth() - 1);

        const baseMatch = {
            functionName: {
                $in: [
                    'finishRebirth',
                    'finishRebirthDouble',
                    'finishRebirthItem',
                    'buyDuckling',
                    'finishHatching',
                    'finishDuckHatching',
                    'finishTRTLHatching',
                    'finishMutantHatching',
                    'fixedGene',
                    'freeGene',
                    'instanMergeItem',
                    'finishShakeItBaby',
                    'exportMantle',
                    'directBuyItem',
                    'directBuyItemMultiple',
                ],
            },
        };

        const buildPipeline = (timestampFilter?: Date) => {
            // Match with actual field paths for index usage
            const matchStage: any = {
                'invoke.functionName': baseMatch.functionName,
            };
            if (timestampFilter) {
                matchStage.timestamp = { $gte: timestampFilter };
            }

            return [
                // Match FIRST - uses indexes, filters 3.9M down to ~50-100K
                {
                    $match: matchStage,
                },
                // Project AFTER filtering
                {
                    $project: {
                        functionName: '$invoke.functionName',
                        dApp: '$invoke.dApp',
                        sender: '$sender',
                    },
                },
                {
                    $group: {
                        _id: {
                            functionName: '$functionName',
                            dApp: '$dApp',
                            sender: '$sender',
                        },
                    },
                },
                {
                    $group: {
                        _id: {
                            functionName: '$_id.functionName',
                            dApp: '$_id.dApp',
                        },
                        count: { $sum: 1 },
                    },
                },
                {
                    $project: {
                        _id: 0,
                        functionName: '$_id.functionName',
                        dApp: '$_id.dApp',
                        count: 1,
                    },
                },
            ];
        };

        console.log('Starting NFT creation stats aggregation... and current time is ', new Date().toISOString());

        // Run queries separately to ensure index usage (facet doesn't support hints)
        const [allTimeStats, lastMonthStats, last24hStats] = await Promise.all([
            TransactionDetailsModel.aggregate(buildPipeline()).allowDiskUse(true).exec(),
            TransactionDetailsModel.aggregate(buildPipeline(lastMonth)).allowDiskUse(true).exec(),
            TransactionDetailsModel.aggregate(buildPipeline(last24h)).allowDiskUse(true).exec(),
        ]);

        const stats = {
            allTime: allTimeStats,
            lastMonth: lastMonthStats,
            last24h: last24hStats,
        };

        console.log('Completed NFT creation stats aggregation. and current time is ', new Date().toISOString());

        return stats;
    },

    async getInteractionStats(): Promise<{
        allTime: {
            simpleInteractions: { dApp: string; count: number }[];
            methodCounts: { dApp: string; functionName: string; count: number }[];
        };
        lastMonth: {
            simpleInteractions: { dApp: string; count: number }[];
            methodCounts: { dApp: string; functionName: string; count: number }[];
        };
        last24h: {
            simpleInteractions: { dApp: string; count: number }[];
            methodCounts: { dApp: string; functionName: string; count: number }[];
        };
    }> {
        const now = new Date();
        const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const lastMonth = new Date(now);
        lastMonth.setMonth(lastMonth.getMonth() - 1);

        console.log('Starting duck interaction stats aggregation... and current time is ', new Date().toISOString());
        // Run separate queries for better index usage (instead of $facet)
        const [
            simpleInteractionsAllTime,
            methodCountsAllTime,
            simpleInteractionsLastMonth,
            methodCountsLastMonth,
            simpleInteractionsLast24h,
            methodCountsLast24h,
        ] = await Promise.all([
            // Simple interactions - all time
            TransactionDetailsModel.aggregate([
                {
                    $match: {
                        'invoke.dApp': {
                            $in: [
                                DUCK_INCUBATOR_DAPP_ADDRESS,
                                DUCK_BREEDER_DAPP_ADDRESS,
                                DUCK_FARMING_DAPP_ADDRESS,
                                DUCK_REBIRTH_DAPP_ADDRESS,
                                MEGA_DUCK_HOUSE_DAPP_ADDRESS,
                                DUCK_HOUSE_DAPP_ADDRESS,
                                RENT_DAPP_ADDRESS,
                            ],
                        },
                    },
                },
                { $group: { _id: '$invoke.dApp', count: { $sum: 1 } } },
                { $project: { _id: 0, dApp: '$_id', count: 1 } },
            ])
                .allowDiskUse(true)
                .exec(),

            // Method counts - all time
            TransactionDetailsModel.aggregate([
                {
                    $match: {
                        $or: [
                            {
                                'invoke.dApp': NEW_HUNT_DAPP_ADDRESS,
                                'invoke.functionName': { $in: ['lockDuck', 'buyAccessItemAndLockDuck'] },
                            },
                            {
                                'invoke.dApp': MANTLE_DAPP_ADDRESS,
                                'invoke.functionName': 'putOnArtefact',
                            },
                            {
                                'invoke.dApp': WEARABLES_DAPP_ADDRESS,
                                'invoke.functionName': 'wearItemToDuck',
                            },
                        ],
                    },
                },
                {
                    $lookup: {
                        from: 'duck-props',
                        localField: 'invoke.payments.0.assetId',
                        foreignField: 'assetId',
                        as: 'matchingProps',
                    },
                },
                {
                    $match: {
                        $or: [
                            { 'invoke.dApp': WEARABLES_DAPP_ADDRESS, 'matchingProps.0': { $exists: true } },
                            { 'invoke.dApp': { $ne: WEARABLES_DAPP_ADDRESS } },
                        ],
                    },
                },
                {
                    $group: {
                        _id: { dApp: '$invoke.dApp', functionName: '$invoke.functionName' },
                        count: { $sum: 1 },
                    },
                },
                {
                    $project: { _id: 0, dApp: '$_id.dApp', functionName: '$_id.functionName', count: 1 },
                },
            ])
                .allowDiskUse(true)
                .exec(),

            // Simple interactions - last month
            TransactionDetailsModel.aggregate([
                {
                    $match: {
                        'timestamp': { $gte: lastMonth },
                        'invoke.dApp': {
                            $in: [
                                DUCK_INCUBATOR_DAPP_ADDRESS,
                                DUCK_BREEDER_DAPP_ADDRESS,
                                DUCK_FARMING_DAPP_ADDRESS,
                                DUCK_REBIRTH_DAPP_ADDRESS,
                                MEGA_DUCK_HOUSE_DAPP_ADDRESS,
                                DUCK_HOUSE_DAPP_ADDRESS,
                                RENT_DAPP_ADDRESS,
                            ],
                        },
                    },
                },
                { $group: { _id: '$invoke.dApp', count: { $sum: 1 } } },
                { $project: { _id: 0, dApp: '$_id', count: 1 } },
            ])
                .allowDiskUse(true)
                .exec(),

            // Method counts - last month
            TransactionDetailsModel.aggregate([
                {
                    $match: {
                        timestamp: { $gte: lastMonth },
                        $or: [
                            {
                                'invoke.dApp': NEW_HUNT_DAPP_ADDRESS,
                                'invoke.functionName': { $in: ['lockDuck', 'buyAccessItemAndLockDuck'] },
                            },
                            {
                                'invoke.dApp': MANTLE_DAPP_ADDRESS,
                                'invoke.functionName': 'putOnArtefact',
                            },
                            {
                                'invoke.dApp': WEARABLES_DAPP_ADDRESS,
                                'invoke.functionName': 'wearItemToDuck',
                            },
                        ],
                    },
                },
                {
                    $lookup: {
                        from: 'duck-props',
                        localField: 'invoke.payments.0.assetId',
                        foreignField: 'assetId',
                        as: 'matchingProps',
                    },
                },
                {
                    $match: {
                        $or: [
                            { 'invoke.dApp': WEARABLES_DAPP_ADDRESS, 'matchingProps.0': { $exists: true } },
                            { 'invoke.dApp': { $ne: WEARABLES_DAPP_ADDRESS } },
                        ],
                    },
                },
                {
                    $group: {
                        _id: { dApp: '$invoke.dApp', functionName: '$invoke.functionName' },
                        count: { $sum: 1 },
                    },
                },
                {
                    $project: { _id: 0, dApp: '$_id.dApp', functionName: '$_id.functionName', count: 1 },
                },
            ])
                .allowDiskUse(true)
                .exec(),

            // Simple interactions - last 24h
            TransactionDetailsModel.aggregate([
                {
                    $match: {
                        'timestamp': { $gte: last24h },
                        'invoke.dApp': {
                            $in: [
                                DUCK_INCUBATOR_DAPP_ADDRESS,
                                DUCK_BREEDER_DAPP_ADDRESS,
                                DUCK_FARMING_DAPP_ADDRESS,
                                DUCK_REBIRTH_DAPP_ADDRESS,
                                MEGA_DUCK_HOUSE_DAPP_ADDRESS,
                                DUCK_HOUSE_DAPP_ADDRESS,
                                RENT_DAPP_ADDRESS,
                            ],
                        },
                    },
                },
                { $group: { _id: '$invoke.dApp', count: { $sum: 1 } } },
                { $project: { _id: 0, dApp: '$_id', count: 1 } },
            ])
                .allowDiskUse(true)
                .exec(),

            // Method counts - last 24h
            TransactionDetailsModel.aggregate([
                {
                    $match: {
                        timestamp: { $gte: last24h },
                        $or: [
                            {
                                'invoke.dApp': NEW_HUNT_DAPP_ADDRESS,
                                'invoke.functionName': { $in: ['lockDuck', 'buyAccessItemAndLockDuck'] },
                            },
                            {
                                'invoke.dApp': MANTLE_DAPP_ADDRESS,
                                'invoke.functionName': 'putOnArtefact',
                            },
                            {
                                'invoke.dApp': WEARABLES_DAPP_ADDRESS,
                                'invoke.functionName': 'wearItemToDuck',
                            },
                        ],
                    },
                },
                {
                    $lookup: {
                        from: 'duck-props',
                        localField: 'invoke.payments.0.assetId',
                        foreignField: 'assetId',
                        as: 'matchingProps',
                    },
                },
                {
                    $match: {
                        $or: [
                            { 'invoke.dApp': WEARABLES_DAPP_ADDRESS, 'matchingProps.0': { $exists: true } },
                            { 'invoke.dApp': { $ne: WEARABLES_DAPP_ADDRESS } },
                        ],
                    },
                },
                {
                    $group: {
                        _id: { dApp: '$invoke.dApp', functionName: '$invoke.functionName' },
                        count: { $sum: 1 },
                    },
                },
                {
                    $project: { _id: 0, dApp: '$_id.dApp', functionName: '$_id.functionName', count: 1 },
                },
            ])
                .allowDiskUse(true)
                .exec(),
        ]);

        console.log(
            'Completed duck interaction stats aggregation. and current time is ',
            new Date().toISOString(),
            'and results:',
        );

        console.log({
            allTime: {
                simpleInteractions: simpleInteractionsAllTime,
                methodCounts: methodCountsAllTime,
            },
            lastMonth: {
                simpleInteractions: simpleInteractionsLastMonth,
                methodCounts: methodCountsLastMonth,
            },
            last24h: {
                simpleInteractions: simpleInteractionsLast24h,
                methodCounts: methodCountsLast24h,
            },
        });

        console.log({
            simpleInteractionsAllTime,
            methodCountsAllTime,
            simpleInteractionsLastMonth,
            methodCountsLastMonth,
            simpleInteractionsLast24h,
            methodCountsLast24h,
        });
        // Return in the same format as before
        return {
            allTime: {
                simpleInteractions: simpleInteractionsAllTime,
                methodCounts: methodCountsAllTime,
            },
            lastMonth: {
                simpleInteractions: simpleInteractionsLastMonth,
                methodCounts: methodCountsLastMonth,
            },
            last24h: {
                simpleInteractions: simpleInteractionsLast24h,
                methodCounts: methodCountsLast24h,
            },
        } as any;
    },
};

export default transactionsRepository;
