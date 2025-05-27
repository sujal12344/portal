import * as wt from '@waves/waves-transactions';

import { log } from '$shared/services/log';

import { getAddress } from '$shared/domain/constants';
import { Duck, EnrichedDuck } from '$shared/types/cache-api';
import { NODE_URL } from '../constants';
import { getCollectiveFarmsObject } from '../models/mongo/farm';
import ducksService from '../services/DucksService';
import helperService from '../services/HelperService';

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

const collectFarmingRewardProxy = async (farmAddress, duckIds: string[]) => {
    const listValues: Array<{ type: 'string'; value: string }> = duckIds.map((duckId) => ({
        type: 'string',
        value: duckId,
    }));
    const invoke = wt.invokeScript(
        {
            dApp: farmAddress,
            call: {
                function: 'claimFarmingRewardProxyList',
                args: [
                    {
                        type: 'list',
                        value: listValues,
                    },
                ],
            },
        },
        masterAccountSeed,
    );

    await wt.broadcast(invoke, NODE_URL);
    await wt.waitForTx(invoke.id, { apiBase: NODE_URL });
};

const getDucksWithFarmingReward = async (farmAddress): Promise<EnrichedDuck[]> => {
    const { data: ducks } = await ducksService.fetchDucksOnAddress(farmAddress, {
        on: [getAddress('DUCK_FARMING_DAPP')],
        details: true,
        size: 200_000,
    });
    function isEnrichedDuck(duck: Duck | EnrichedDuck): duck is EnrichedDuck {
        return (duck as EnrichedDuck).farmingParams !== undefined;
    }
    const enrichedDucks: EnrichedDuck[] = ducks.filter(isEnrichedDuck) as EnrichedDuck[];
    return enrichedDucks.filter((duck) => {
        const toClaimEggLets = duck.farmingParams.toClaim ?? 0;
        return toClaimEggLets > 0;
    });
};

const callCollectFarmingReward = async (farmAddress, ducksWithReward) => {
    const batches = helperService.batchEntries(ducksWithReward, 13);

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

    const ducksWithReward: EnrichedDuck[] = await getDucksWithFarmingReward(farmAddress);
    const totalReward =
        ducksWithReward.reduce((acc, duck) => {
            const toClaim = duck.farmingParams.toClaim;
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
