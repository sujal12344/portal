import { CronJob } from 'cron';

import { getAddress } from '$shared/domain/constants';
import { log } from '$shared/services/log';
import type { IFarm } from '$shared/types';

import GameModel from '../game/models/game';
import MarketplaceModel from '../game/models/marketplace';
import PlayerModel from '../game/models/player';
import artefactService from '../services/ArtefactService';
import caninesService from '../services/CaninesService';
import collectiveFarmService from '../services/CollectiveFarmService';
import ducksService from '../services/DucksService';
import felinesService from '../services/FelinesService';
import helperService from '../services/HelperService';
import mutantsService from '../services/MutantsService';
import peteService from '../services/PeteService';
import pricesBalanceService from '../services/Prices&BalanceService';
import turtlesService from '../services/TurtlesService';
import collectRewards from './collect-rewards';
import { collectFarmingReward } from './collective-farms-oracle';
import InGameNumbers from './in-game-numbers';
import { loadLastPurchasesLog } from './last-purchases-log';
import eaglesService from '../services/EaglesService';
import customLog from '$shared/utils/customLog';
import { sendMessage } from '../telegram';
// TODO: Maybe find a solution to this cron?
let marketplaceUpdateInProgress = false;
let marketplaceUpdateStartedTs = 0;
const isMasterProcess = process.env.pm_id ? parseInt(process.env.pm_id, 10) === 1 : true;

const AUCTION_DAPP_ADDRESS = getAddress('AUCTION_DAPP');
const PETE_DAPP_ADDRESS = getAddress('PETE_DAPP_ADDRESS');

const payCollectiveFarmsRewardsJob = new CronJob('1 0 * * *', () => {
    collectFarmingReward()
        .then((res) => {
            log('(CFRD) Collected farming rewards', res);
        })
        .catch((e) => {
            log(`(CFRD) [ERROR] Cannot collected farming rewards ${e.message.toString()}`, e);
        });
});

const updateCollectiveFarmRewardsJob = new CronJob('30 2 * * *', () => {
    collectRewards()
        .then(() => {
            log('(CFR) Collected farming rewards');
        })
        .catch((e) => {
            log('(CFR) [ERROR] Cannot update farming power', e.message, e);
        });
});

const updateMarketplaceJob = new CronJob('*/2 * * * *', async () => {
    try {
        if (marketplaceUpdateInProgress && Date.now() - marketplaceUpdateStartedTs < 120000) return;
        marketplaceUpdateStartedTs = Date.now();
        log(`(UMJ) Marketplace update started ${marketplaceUpdateStartedTs} - ${process.env.pm_id}`);
        marketplaceUpdateInProgress = true;
        const ducks = await ducksService.fetchDucksOnSale({ size: 200_000 });
        const turtles = await turtlesService.fetchTurtlesOnSale({ size: 200_000 });
        const mutants = await mutantsService.fetchMutantsOnSale({ size: 200_000 });
        const canines = await caninesService.fetchCaninesOnSale({ size: 200_000 });
        const felines = await felinesService.fetchFelinesOnSale({ size: 200_000 });
        const eagles = await eaglesService.fetchEaglesOnSale({ size: 200_000 });
        const rawItems = await artefactService.fetchArtefactsOnSale({ size: 200_000 });

        /**const petesDetails = await peteService.fetchPeteDetailsForAddress(AUCTION_DAPP_ADDRESS).then((petes) =>
            petes.map((pete) => {
                const originalName = pete.name;
                const manipulateAssetDetails = { ...pete, name: 'ART-PETE' };
                return peteService.formatPeteData({
                    assetDetails: manipulateAssetDetails,
                    owner: AUCTION_DAPP_ADDRESS,
                    onSale: true,
                    type: 'ART-PETE',
                    title: originalName,
                });
            }),
        );**/

        const allNfts = [
            ...rawItems,
            ...ducks,
            ...turtles,
            ...canines,
            ...felines,
            ...eagles,
            //...petesDetails,
            ...mutants,
        ];
        const items = rawItems.map((nft) => {
            let name = nft.name;
            if (peteService.isPete(nft.issuer)) {
                name = 'PETE';
            }
            return {
                ...nft,
                name,
            };
        });
        log(`\x1b[32m$${`(UMJ) Marketplace update, got ${allNfts.length} auctions`}\x1b[0m`);

        //const petes = petesDetails.filter((item) => item.issuer === PETE_DAPP_ADDRESS);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return MarketplaceModel.set({ ducks, items, turtles, canines, felines, eagles, mutants } as any);
    } catch (e) {
        customLog('(UMJ) [ERROR] updateMarketplaceJob', 'brightRed');
        sendMessage({
            text: `[${process.env.NODE_ENV.toUpperCase()} MARKETPLACE ERROR]: updateMarketplaceJob: ${e.message}`,
        });
        console.error(e);
        marketplaceUpdateInProgress = false;
    }
});

const inGameNumbersJob = new CronJob('*/10 * * * *', async () => {
    try {
        log('(IGN) Starting inGameNumbersJob');
        const monthlySales = helperService.numberFormatter((await pricesBalanceService.getMonthlySalesUsd()) * 1.5, 1);
        const EGGToUsdtRate = Number(await pricesBalanceService.getEggPrice()).toFixed(0);
        const collectiveFarmsInvestors = ((await collectiveFarmService.getCollectiveFarms()) as IFarm[])
            .reduce((acc, farm) => acc + farm.participants, 0)
            .toString();
        const playersCount = `${await PlayerModel.countDocuments()}`;
        const dateNow = new Date();
        const time30DaysAgo = dateNow.getTime() - 30 * 24 * 60 * 60 * 1000;
        const dateNow30DaysAgo = new Date(time30DaysAgo);
        const pvpCount: string = helperService.numberFormatter(
            (
                await GameModel.aggregate([
                    {
                        $match: {
                            farmsStats: { $exists: true },
                            startDate: { $gte: dateNow30DaysAgo as any },
                        },
                    },
                    {
                        $project: {
                            startDate: true,
                            endDate: true,
                            farmsStats: {
                                $objectToArray: '$farmsStats',
                            },
                        },
                    },
                    { $unwind: { path: '$farmsStats' } },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: '$farmsStats.v.games' },
                        },
                    },
                    {
                        $project: {
                            _id: 0,
                            total: 1,
                        },
                    },
                ])
            )[0]?.total ?? 0,
            1,
        );
        await InGameNumbers.deleteMany({});
        await InGameNumbers.create({
            pvpCount,
            playersCount,
            monthlySales,
            EGGToUsdtRate,
            collectiveFarmsInvestors,
        });
    } catch (e) {
        log('(IGN) [ERROR]', e);
    }
});

const loadLastPurchasesLogJob = new CronJob('*/10 * * * *', async () => {
    loadLastPurchasesLog().catch((err) => {
        log('(LPL) [ERROR]', err);
    });
});

const startCronJobs = (): void => {
    console.log('Starting CRON jobs');
    if (!isMasterProcess) {
        console.log(
            `Won't start CRON jobs, because this is not master worker (id = ${process.env.pm_id}), ${parseInt(process.env.pm_id, 10)}`,
        );
        return;
    }
    try {
        loadLastPurchasesLogJob.start();
        inGameNumbersJob.start();
        updateCollectiveFarmRewardsJob.start();
        updateMarketplaceJob.start();

        if (process.env.NODE_ENV === 'production') {
            // bidCancelled.start();
            payCollectiveFarmsRewardsJob.start();
        } else {
            log(`Won't start CRON jobs, because this is not master worker (id = ${process.env.pm_id})`);
        }
    } catch (e) {
        log('Error during CRON job for marketplace', e);
    }
};

export default startCronJobs;
