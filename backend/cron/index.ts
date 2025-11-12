import { CronJob } from 'cron';

import { getAddress } from '$shared/domain/constants';
import { log } from '$shared/services/log';
import type { IFarm } from '$shared/types';

import MarketplaceModel from '../game/models/marketplace';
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

export const updateMarketplaceJob = new CronJob('*/2 * * * *', async () => {
    if (marketplaceUpdateInProgress) {
        const timeSinceLastUpdate = Date.now() - marketplaceUpdateStartedTs;
        if (timeSinceLastUpdate < 120000) {
            log(`(UMJ) Marketplace update already in progress, skipping. Elapsed: ${timeSinceLastUpdate}ms`);
            return;
        } else {
            log(`(UMJ) Stale update detected (${timeSinceLastUpdate}ms), forcing new update`);
        }
    }

    marketplaceUpdateStartedTs = Date.now();
    const jobStartTime = Date.now();
    const jobId = `${process.env.pm_id || 'standalone'}-${Date.now()}`;

    log(`(UMJ) [${jobId}] Marketplace update started`);
    marketplaceUpdateInProgress = true;

    try {
        const fetchWithRetry = async <T>(fetchFn: () => Promise<T>, name: string, retries = 2): Promise<T> => {
            for (let i = 0; i <= retries; i++) {
                try {
                    return await fetchFn();
                } catch (error) {
                    if (i === retries) throw error;
                    log(`(UMJ) [${jobId}] Retry ${i + 1} for ${name}:`, error.message);
                    await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
                }
            }
            throw new Error(`Failed to fetch ${name} after ${retries} retries`);
        };

        log(`(UMJ) [${jobId}] Fetching marketplace data...`);

        const [ducks, turtles, mutants, canines, felines, eagles, rawItems] = await Promise.all([
            fetchWithRetry(() => ducksService.fetchDucksOnSale({ size: 200_000 }), 'ducks'),
            fetchWithRetry(() => turtlesService.fetchTurtlesOnSale({ size: 200_000 }), 'turtles'),
            fetchWithRetry(() => mutantsService.fetchMutantsOnSale({ size: 200_000 }), 'mutants'),
            fetchWithRetry(() => caninesService.fetchCaninesOnSale({ size: 200_000 }), 'canines'),
            fetchWithRetry(() => felinesService.fetchFelinesOnSale({ size: 200_000 }), 'felines'),
            fetchWithRetry(() => eaglesService.fetchEaglesOnSale({ size: 200_000 }), 'eagles'),
            fetchWithRetry(() => artefactService.fetchArtefactsOnSale({ size: 200_000 }), 'artifacts'),
        ]);

        const items = rawItems.map((nft) => ({
            ...nft,
            name: peteService.isPete(nft.issuer) ? 'PETE' : nft.name,
        }));

        const stats = {
            ducks: ducks.length,
            turtles: turtles.length,
            mutants: mutants.length,
            canines: canines.length,
            felines: felines.length,
            eagles: eagles.length,
            items: items.length,
        };

        const totalAuctions = Object.values(stats).reduce((a, b) => a + b, 0);

        log(
            `(UMJ) [${jobId}] Fetched ${Object.entries(stats)
                .map(([k, v]) => `${k}: ${v}`)
                .join(', ')}`,
            totalAuctions,
            'auctions',
        );

        await MarketplaceModel.set({ ducks, items, turtles, canines, felines, eagles, mutants } as any);

        const duration = Date.now() - jobStartTime;
        log(`(UMJ) [${jobId}] Update completed successfully in ${duration}ms`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const duration = Date.now() - jobStartTime;

        log(`(UMJ) [${jobId}] [ERROR] Failed after ${duration}ms:`, error);

        try {
            await sendMessage({
                text:
                    `[${process.env.NODE_ENV?.toUpperCase() || 'UNKNOWN'} MARKETPLACE ERROR]: updateMarketplaceJob failed after ${duration}ms\n` +
                    `Error: ${errorMessage}\n` +
                    `Job ID: ${jobId}`,
            });
        } catch (telegramError) {
            log('(UMJ) Failed to send Telegram notification:', telegramError);
        }

        throw error;
    } finally {
        marketplaceUpdateInProgress = false;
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
        updateCollectiveFarmRewardsJob.start();
        // updateMarketplaceJob.start(); // DISABLED: Frontend now queries cache service directly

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
