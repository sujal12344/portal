import * as wt from '@waves/waves-transactions';

import { log } from '$shared/services/log';

import { NODE_URL } from '../constants';
import { getCollectiveFarmsObject } from '../models/mongo/farm';
import helperService from '../services/HelperService';
import ducksService from '../services/DucksService';

const getMasterAccountSeed = (): string => {
    if (process.env.NODE_ENV !== 'development') {
        return process.env.MASTER_ACCOUNT_SEED;
    }
    return '';
};

const masterAccountSeed = getMasterAccountSeed();

const setLockToFarmAccount = async (farmAddress, val) => {
    const invoke = wt.invokeScript(
        {
            dApp: farmAddress,
            call: {
                function: 'setLock',
                args: [{ type: 'boolean', value: val }],
            },
        },
        masterAccountSeed,
    );
    await wt.broadcast(invoke, NODE_URL);
    await wt.waitForTx(invoke.id, { apiBase: NODE_URL });
};

const collectFarmingRewardProxy = async (farmAddress, duckIds) => {
    const invoke = wt.invokeScript(
        {
            dApp: farmAddress,
            call: {
                function: 'claimFarmingRewardProxy',
                args: [{ type: 'string', value: duckIds.join(';') }],
            },
        },
        masterAccountSeed,
    );

    await wt.broadcast(invoke, NODE_URL);
    await wt.waitForTx(invoke.id, { apiBase: NODE_URL });
};

const getDucksWithFarmingReward = async (farmAddress) => {
    const ducks = await ducksService.getReadyDucks(farmAddress, {
        getOnSale: true,
        getCanBreedStatus: true,
        getFarmingRewards: true,
        getAchievements: false,
    });
    return ducks.filter((duck) => {
        const toClaimEggLets = typeof duck.toClaim === 'string' ? parseInt(duck.toClaim, 10) : duck.toClaim ?? 0;
        return !(Number.isNaN(toClaimEggLets) || toClaimEggLets < 1);
    });
};

const callCollectFarmingReward = async (farmAddress, ducksWithReward) => {
    const batches = helperService.batchEntries(ducksWithReward, 10);

    for (const batch of batches) {
        const duckIds = batch.map((duck) => duck.assetId);
        try {
            await collectFarmingRewardProxy(farmAddress, duckIds);
        } catch (e) {
            log(`(CFRD) [${farmAddress}] [ERROR] Error during collecting farming rewards`, e.message, e);
        }
    }
};

const payCollectiveFarmReward = async (farmAddress: addressId) => {
    log(`(CFRD) [${farmAddress}] Getting ducks with rewards`);

    const ducksWithReward = await getDucksWithFarmingReward(farmAddress);
    const totalReward =
        ducksWithReward.reduce((acc, duck) => {
            const toClaim = typeof duck.toClaim === 'string' ? parseInt(duck.toClaim, 10) : duck.toClaim;

            return acc + toClaim;
        }, 0) * 1e6;
    log(`(CFRD) [${farmAddress}] Found ${ducksWithReward.length} ducks with total reward ${totalReward}`);

    log(`(CFRD) [${farmAddress}] Lock account`);
    await setLockToFarmAccount(farmAddress, true);

    log(`(CFRD) [${farmAddress}] Collective farming reward`);
    await callCollectFarmingReward(farmAddress, ducksWithReward);

    log(`(CFRD) [${farmAddress}] Unlock account`);
    await setLockToFarmAccount(farmAddress, false);

    log(`(CFRD) [${farmAddress}] To distribute and unstaked reward values are updated`);

    return farmAddress;
};

export const collectFarmingReward = async (): Promise<{ success: string[]; error: string[] }> => {
    const processedAddresses = {
        success: [],
        error: [],
    };
    try {
        const farmDetails = await getCollectiveFarmsObject();

        log('(CFRD) Farms:', Object.keys(farmDetails));

        for (const farmAddress of Object.keys(farmDetails)) {
            try {
                processedAddresses.success.push(await payCollectiveFarmReward(farmAddress));
            } catch (e) {
                log(`(CFRD) [${farmAddress}] [ERROR] Error while paying reward`, e.message, e);
                processedAddresses.error.push(farmAddress);
                await setLockToFarmAccount(farmAddress, false);
            }
        }
    } catch (e) {
        log('(CFRD) [ERROR] Error while getting collective farms:', e.message, e);
    }

    return processedAddresses;
};
