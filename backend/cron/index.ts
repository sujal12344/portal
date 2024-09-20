import { CronJob } from 'cron';

import type { IFarm } from '$shared/types';
import { getAddress } from '$shared/domain/constants';
import { log } from '$shared/services/log';

import helperService from '../services/HelperService';
import ducksService from '../services/DucksService';
import turtlesService from '../services/TurtlesService';
import caninesService from '../services/CaninesService';
import felinesService from '../services/FelinesService';
import artefactService from '../services/ArtefactService';
import pricesBalanceService from '../services/Prices&BalanceService';
import collectiveFarmService from '../services/CollectiveFarmService';
import auctionService from '../services/AuctionService';
import MarketplaceModel from '../game/models/marketplace';
import { collectFarmingReward } from './collective-farms-oracle';
import { loadLastPurchasesLog } from './last-purchases-log';
import collectRewards from './collect-rewards';
import PlayerModel from '../game/models/player';
import GameModel from '../game/models/game';
import InGameNumbers from './in-game-numbers';
import peteService from '../services/PeteService';
import mutantsService from '../services/MutantsService';
// TODO: Maybe find a solution to this cron?
let marketplaceUpdateInProgress = false;
let marketplaceUpdateStartedTs = 0;
const isMasterProcess = process.env.pm_id ? parseInt(process.env.pm_id, 10) === 0 : true;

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
        const readyDucks = await ducksService.getReadyDucks(AUCTION_DAPP_ADDRESS, {
            getOnSale: true,
            getCanBreedStatus: true,
        });
        let readyTurtles = await turtlesService.getReadyAnimals(AUCTION_DAPP_ADDRESS, {
            getOnSale: true,
            getCanBreedStatus: true,
        });
        readyTurtles = readyTurtles.map((turtle) => ({ ...turtle, onSale: true }));
        const readyMutants = await mutantsService.getReadyMutants(AUCTION_DAPP_ADDRESS, {
            getOnSale: true,
            getCanBreedStatus: true,
        });
        const readyCanines = await caninesService.getReadyAnimals(AUCTION_DAPP_ADDRESS, {
            getOnSale: true,
            getCanBreedStatus: true,
        });
        const readyFelines = await felinesService.getReadyAnimals(AUCTION_DAPP_ADDRESS, {
            getOnSale: true,
            getCanBreedStatus: true,
        });
        const artefacts = await artefactService.fetchArtefactDetailsForAddress(AUCTION_DAPP_ADDRESS).then((artefacts) =>
            artefacts.map((artefact) =>
                artefactService.formatArtefactData({
                    assetDetails: artefact,
                    owner: AUCTION_DAPP_ADDRESS,
                    onSale: true,
                }),
            ),
        );
        const petes = await peteService.fetchPeteDetailsForAddress(AUCTION_DAPP_ADDRESS).then((petes) =>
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
        );

        const batches = [];
        const allNfts = [
            ...artefacts,
            ...readyDucks,
            ...readyTurtles,
            ...readyCanines,
            ...readyFelines,
            ...petes,
            ...readyMutants,
        ];

        let i;
        let j;
        const chunk = 30;
        log('(UMJ) Marketplace update, got ducks', allNfts.length);
        for (i = 0, j = allNfts.length; i < j; i += chunk) {
            batches.push(allNfts.slice(i, i + chunk));
        }

        const allData = new Promise((resolve) => {
            Promise.all(
                batches.map((batch) => auctionService.fetchMarketplaceNftDetails(batch, { avoidCache: true })),
            ).then((results) => {
                let aggregatedResults = [];
                results.forEach((res) => {
                    aggregatedResults = aggregatedResults.concat(res);
                });

                resolve(aggregatedResults);
            });
        });

        allData
            .then((res: any) => {
                log(
                    `(UMJ) Marketplace successfully updated ${marketplaceUpdateStartedTs} – took ${
                        Date.now() - marketplaceUpdateStartedTs
                    }`,
                );
                marketplaceUpdateInProgress = false;
                const ducks = res.filter((item) => !item.isArtefact && item.name.startsWith('DUCK-'));
                const items = res.filter((item) => item.isArtefact);
                const turtles = res.filter((item) => item.name.startsWith('TRTL-'));
                const canines = res.filter((item) => item.name.startsWith('CANI-'));
                const felines = res.filter((item) => item.name.startsWith('FELI-'));
                const petes = res.filter((item) => item.issuer === PETE_DAPP_ADDRESS);
                const mutants = res.filter((item) => item.name.startsWith('MTNT'));
                return MarketplaceModel.set({ ducks, items, turtles, petes, canines, felines, mutants } as any);
            })
            .catch((e) => {
                log(
                    `(UMJ) [ERROR] Marketplace update error ${Date.now()} – took ${
                        Date.now() - marketplaceUpdateStartedTs
                    }`,
                    e,
                );
                marketplaceUpdateInProgress = false;
            });
    } catch (e) {
        log('(UMJ) [ERROR] updateMarketplaceJob', e);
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
    if (!isMasterProcess) {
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
