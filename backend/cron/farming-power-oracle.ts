import * as wt from '@waves/waves-transactions';
import * as fs from 'fs';
import * as path from 'path';

import { getAddress } from '$shared/domain/constants';
import { getDataKeyPart, getKeyPart } from '$shared/domain/contract-data';
import { log } from '$shared/services/log';
import { chunkUpBy, isDevEnv, split, toRecord } from '$shared/utils';

import { NODE_URL } from '../constants';
import helperService from '../services/HelperService';
import farmingService from '../services/FarmingService';
import assetsService from '../services/AssetsService';
import productionService from '../services/ProductionService';
import artefactService from '../services/ArtefactService';

const testSeed = isDevEnv() ? '' : process.env.FARMING_DAPP_SEED;
const STATE_BACKUP_PATH = isDevEnv() ? path.resolve('backups/state/') : process.env.BACKUP_PATH ?? '/backups/state/';

const FARMING_DAPP_ADDRESS = getAddress('FARMING_DAPP');

export const updateDucksWithFarmingPower = async (): Promise<void> => {
    const [
        farmingEntries,
        actualAssetsOnFarmingAddress,
        { ducksFarmingBoostsMap, usersFarmingBoostsMap },
        currentHeight,
        farmingGlobals,
    ] = await Promise.all([
        farmingService.fetchAllFarmingEntries(),
        helperService.getNftsOnAddress(FARMING_DAPP_ADDRESS),
        artefactService.fetchAllFarmingBoosts(),
        helperService.getBlockchainHeight(),
        farmingService.fetchFarmingGlobals(),
    ]);
    log('(FPO) Data for farming power oracle received');

    const actualFarmingPower = farmingEntries.filter(farmingService.isActualFarmingPower);

    const assetIds = toRecord(actualFarmingPower, getDataKeyPart(3), ({ key, value }) => ({
        newRarity: 0,
        oldRarity: value,
        address: getKeyPart(key, 1),
        lastCheckFarmedAmount: {},
        lastCheckInterest: {},
    }));

    const assetsOnFarmingMap = actualAssetsOnFarmingAddress.reduce(
        (map, { assetId }) => map.set(assetId, true),
        new Map<string, boolean>(),
    );
    log('(FPO) Fetching assets details');
    const assetDetails = await assetsService.fetchAssetsDetails(Object.keys(assetIds));
    log('(FPO) Calculating rarities');
    const assetsWithRarity = await productionService.addRarity(assetDetails);

    log('(FPO) Forming toUpdate batch');
    const toUpdate = assetsWithRarity
        .map(({ assetId, rarity }) => {
            const { oldRarity, address } = assetIds[assetId];
            const duckBoost = ducksFarmingBoostsMap.get(assetId);
            const userBoost = usersFarmingBoostsMap.get(address);
            const totalBoost = (duckBoost ?? 0) + (userBoost ?? 0);

            if (!assetsOnFarmingMap.has(assetId)) {
                return {
                    newRarity: -1,
                    oldRarity,
                    address,
                    assetId,
                };
            }

            const newRarity = Math.round((rarity / 100) * (100 + totalBoost));

            if (newRarity === 0) {
                log(`(FPO) New rarity is zero = ${assetId}`);
            }
            if (newRarity > oldRarity) {
                log(
                    `(FPO) !!! New rarity is greater than old rarity = ${assetId} !!!, newRarity: ${newRarity}, oldRarity: ${oldRarity}`,
                );
            }

            return {
                newRarity: newRarity === 0 ? 1 : newRarity,
                oldRarity,
                address,
                assetId,
            };
        })
        .filter(({ newRarity, assetId }) => Math.round(newRarity) !== assetIds[assetId].oldRarity);

    const currentTotalFarmingPower = Math.round(
        assetsWithRarity.reduce((accumulator, asset) => accumulator + Math.round(asset.rarity), 0),
    );

    const currentInterest = farmingService.calculateCurrentInterest({
        blockchainHeight: currentHeight,
        ...farmingGlobals,
    });

    if (
        toUpdate.length === 0 &&
        currentInterest === farmingGlobals.globalLastCheckInterest &&
        currentTotalFarmingPower === farmingGlobals.globalFarmingPower
    ) {
        log('(FPO) Farming power does not need for update');
        return;
    }
    const dataTxValues = [];

    log('(FPO) Backing up old state');
    const currentStateBackup = await farmingService.fetchAllData({ avoidCache: true });
    const backupPath = path.resolve(STATE_BACKUP_PATH, `./state-backup-${Date.now()}.json`);
    fs.writeFileSync(backupPath, JSON.stringify({ currentStateBackup }), { encoding: 'utf-8' });
    log('(FPO) Successfully backed up old state');

    farmingEntries.forEach(({ key, value }) => {
        const [, address, , assetId, paramName] = split(key, '_');
        if (assetIds[assetId]) {
            if (paramName === 'lastCheckFarmedAmount') {
                assetIds[assetId].lastCheckFarmedAmount[address] =
                    value === undefined || Number.isNaN(value) ? 0 : value;
                return;
            }
            if (paramName === 'lastCheckInterest') {
                assetIds[assetId].lastCheckInterest[address] = value;
                return;
            }
        }
    });

    const debugRaritiesTable = [];

    toUpdate.forEach(({ assetId, oldRarity, newRarity, address }) => {
        const lastCheckFarmedAmount = assetIds[assetId].lastCheckFarmedAmount[address] ?? 0;
        const lastCheckInterest = assetIds[assetId].lastCheckInterest[address] ?? 0;
        const newLastCheckFarmedAmount = lastCheckFarmedAmount + oldRarity * (currentInterest - lastCheckInterest);

        dataTxValues.push({
            key: `address_${address}_asset_${assetId}_farmingPower`,
            type: 'integer',
            value: newRarity === -1 ? 0 : newRarity, // for FAKE NFTs we set 0 as farmingPower
        });
        dataTxValues.push({
            key: `address_${address}_asset_${assetId}_lastCheckInterest`,
            type: 'integer',
            value: Math.round(currentInterest),
        });
        dataTxValues.push({
            key: `address_${address}_asset_${assetId}_lastCheckFarmedAmount`,
            type: 'integer',
            value: Math.round(newLastCheckFarmedAmount),
        });

        const delta = oldRarity - newRarity;
        debugRaritiesTable.push({
            asset: assetId,
            oldRarity: assetIds[assetId].oldRarity,
            newRarity: assetIds[assetId].newRarity,
            delta,
        });
    });

    log('(FPO) total_farmingPower', currentTotalFarmingPower);
    log('(FPO) total_lastCheckInterest', currentInterest);
    log('(FPO) total_lastCheckInterestHeight', currentHeight);
    log('(FPO) FarmingPowerUpdated', new Date().toString());

    dataTxValues.push({ key: `total_farmingPower`, type: 'integer', value: currentTotalFarmingPower });
    dataTxValues.push({ key: `total_lastCheckInterest`, type: 'integer', value: currentInterest });
    dataTxValues.push({
        key: `total_lastCheckInterestHeight`,
        type: 'integer',
        value: currentHeight,
    });
    dataTxValues.push({ key: `FarmingPowerUpdated`, type: 'string', value: new Date().toString() });

    const batches = chunkUpBy(99, dataTxValues);
    let transactionsApproved = 0;
    for (const batch of batches) {
        const index = batches.indexOf(batch);
        const signedDataTx = wt.data(
            {
                data: batch,
                additionalFee: 500000,
            },
            testSeed,
        );
        log(`(FPO) Keys to send for oracle update ${dataTxValues.length} (${batches.length})`);

        setTimeout(async () => {
            try {
                await wt.broadcast(signedDataTx, NODE_URL);
                await wt.waitForTx(signedDataTx.id, {
                    apiBase: NODE_URL,
                });
                transactionsApproved++;
                log(`(FPO) transactions approved: ${transactionsApproved}/${batches.length}`);
            } catch (e) {
                log('(FPO) error while invoking transaction', e);
                log('(FPO) failed transaction:', signedDataTx);
            }
        }, 1000 * index);
    }

    console.table(debugRaritiesTable.sort((a, b) => (a.delta > b.delta ? -1 : 1)));
    console.table(toUpdate);
    console.table(debugRaritiesTable);
};

if (process.env.RUN === 'true') {
    updateDucksWithFarmingPower()
        .then(() => {
            log('(FPO) Farming power successfully updated');
        })
        .catch((e) => {
            log(`(FPO) [ERROR] Cannot update farming power ${e.message}`, e);
        });
}
