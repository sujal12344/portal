import { configService } from '../../../../cache-common/ConfigService';
import type { NftName } from '../../../../cache-common/types';

import type { ParsedTransaction } from '../../types';
import { REGEXP } from '../../constants';
import { findDataEntryByKey, findDataEntryByMatch } from '../../domain/filters';
import { checkScriptInvocation, getInvocation } from '../../domain/updates';
import { lockNft, unlockNft } from '../../services/nft-services';
import localCache from '../../services/local-cache';
import { getNumberValue } from '../../domain/converters';
import { log } from '../../services/logger';
import { nftsBlockchainCursor } from '../../services/locator';
import ducksRepository from '../../repositories/ducks';
import caninesRepository from '../../repositories/canine';
import felinesRepository from '../../repositories/feline';

const NEW_HUNT_DAPP_ADDRESS = configService.getValue('NEW_HUNT_DAPP_ADDRESS');
const RENT_DAPP_ADDRESS = configService.getValue('RENT_DAPP_ADDRESS');
const PETE_DAPP_ADDRESS = configService.getValue('PETE_DAPP_ADDRESS');
const GAME_DAPP_ADDRESS = configService.getValue('GAME_DAPP_ADDRESS');
const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');
const FARMING_DAPP_ADDRESS = configService.getValue('FARMING_DAPP_ADDRESS');
const LEGACY_FARMING_DAPP_ADDRESS = configService.getValue('LEGACY_FARMING_DAPP_ADDRESS');
const VEGG_FARMING_DAPP_ADDRESS = configService.getValue('VEGG_FARMING_DAPP_ADDRESS');
const TURTLES_FARMING_DAPP_ADDRESS = configService.getValue('TURTLES_FARMING_DAPP_ADDRESS');
const CANINES_FARMING_DAPP_ADDRESS = configService.getValue('CANINES_FARMING_DAPP_ADDRESS');
const FELINES_FARMING_DAPP_ADDRESS = configService.getValue('FELINES_FARMING_DAPP_ADDRESS');
const SDUCK_DAPP_ADDRESS = configService.getValue('SDUCK_DAPP_ADDRESS');
const OPENSEA_GATEWAY_DAPP_ADDRESS = configService.getValue('OPENSEA_GATEWAY_DAPP_ADDRESS');
const DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('DUCK_HOUSE_DAPP_ADDRESS');
const MEGA_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('MEGA_DUCK_HOUSE_DAPP_ADDRESS');
const LEGACY_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('LEGACY_DUCK_HOUSE_DAPP_ADDRESS');
const LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS');
const XMAS_STBLE_DAPP_ADDRESS = configService.getValue('XMAS_STBLE_DAPP_ADDRESS');
const ACCOUNT_BOOSTER_DAPP_ADDRESS = configService.getValue('ACCOUNT_BOOSTER_DAPP_ADDRESS');
const WEARABLES_DAPP_ADDRESS = configService.getValue('WEARABLES_DAPP_ADDRESS');

const processNftsLocks = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const { invokeMethod, nftsTransfers, stateUpdates } = transaction;

        if (!invokeMethod) {
            continue;
        }

        const ifInvokeBy = getInvocation(invokeMethod);
        const hasInvocationOf = checkScriptInvocation(invokeMethod);

        const thirdPartyLock = async (dapp: string, accessItemName: NftName) => {
            if (hasInvocationOf(dapp).methods('lockDuck', 'buyAccessItemAndLockDuck')) {
                for (const duckId of nftsTransfers.toAddress(NEW_HUNT_DAPP_ADDRESS)) {
                    const entry = findDataEntryByKey(`duck_${duckId}_unlockTime`, stateUpdates.dataEntries);
                    const until = getNumberValue(entry);
                    await lockNft({ intoDApp: dapp, assetId: duckId, until });
                    for (const assetId of nftsTransfers.getTransferredNftIds(accessItemName)) {
                        await lockNft({ intoDApp: dapp, assetId, until });
                    }
                }
            }
        };

        const thirdPartyRentLock = async (dapp: string) => {
            if (hasInvocationOf(dapp).methods('rentDuckFromUser')) {
                const duckId = invokeMethod.args[0].toString();
                const entry = findDataEntryByKey(`duck_${duckId}_unlockTime`, stateUpdates.dataEntries);
                const until = getNumberValue(entry);
                await lockNft({ intoDApp: NEW_HUNT_DAPP_ADDRESS, assetId: duckId, until });
            }
        };

        const thirdPartyUnlock = async (dapp: string, accessItemName: NftName) => {
            return ifInvokeBy(dapp)
                .methods('unstakeDuck')
                .then(async ({ args }) => {
                    const [duckId, address] = args;
                    const assetId = localCache.getNftByName(accessItemName, address.toString());
                    await unlockNft({ assetId });
                    await unlockNft({ assetId: duckId.toString(), dApps: [dapp, LEGACY_FARMING_DAPP_ADDRESS] });
                });
        };

        const duckHouseStake = async (dapp: string) => {
            if (hasInvocationOf(dapp).methods('stakeDuckHouse')) {
                for (const assetId of nftsTransfers.toAddress(dapp)) {
                    await lockNft({ intoDApp: dapp, assetId });
                }
            }
        };

        const peteNftStake = async (dapp: string) => {
            if (hasInvocationOf(dapp).methods('stakeNFTPete')) {
                for (const assetId of nftsTransfers.toAddress(dapp)) {
                    await lockNft({ intoDApp: dapp, assetId });
                }
            }
        };

        const peteNftUnstake = async (dapp: string) => {
            if (hasInvocationOf(dapp).methods('unstakeNFTPete')) {
                for (const assetId of nftsTransfers.toAddress(dapp)) {
                    await unlockNft({ assetId: assetId, dApps: [dapp] });
                }
            }
        };

        const lockXmasStableDuck = async (dapp: string) => {
            if (hasInvocationOf(dapp).methods('stakeDuck')) {
                for (const assetId of nftsTransfers.toAddress(FARMING_DAPP_ADDRESS)) {
                    await lockNft({ intoDApp: NEW_HUNT_DAPP_ADDRESS, assetId: assetId });
                    await lockNft({ intoDApp: FARMING_DAPP_ADDRESS, assetId: assetId });
                    await lockNft({ intoDApp: XMAS_STBLE_DAPP_ADDRESS, assetId: assetId });
                }
            }
        };
        const lockHousesDuck = async (dapp: string) => {
            if (hasInvocationOf(dapp).methods('stakeDuck')) {
                for (const assetId of nftsTransfers.toAddress(FARMING_DAPP_ADDRESS)) {
                    await lockNft({ intoDApp: FARMING_DAPP_ADDRESS, assetId: assetId });
                    await lockNft({ intoDApp: dapp, assetId: assetId });
                }
            }
        };

        const unlockHouses = async (dapp: string) => {
            if (hasInvocationOf(dapp).methods('unstakeDuck')) {
                for (const assetId of nftsTransfers.fromAddress(FARMING_DAPP_ADDRESS)) {
                    await unlockNft({
                        assetId: assetId,
                        dApps: [dapp, FARMING_DAPP_ADDRESS, NEW_HUNT_DAPP_ADDRESS],
                    });
                }
            }
        };

        try {
            if (hasInvocationOf(AUCTION_DAPP_ADDRESS).methods('initAuction')) {
                for (const assetId of nftsTransfers.toAddress(AUCTION_DAPP_ADDRESS)) {
                    await lockNft({ intoDApp: AUCTION_DAPP_ADDRESS, assetId });
                }
            }

            await thirdPartyLock(NEW_HUNT_DAPP_ADDRESS, 'ACCESS-HUNT');
            await thirdPartyRentLock(RENT_DAPP_ADDRESS);
            await thirdPartyUnlock(NEW_HUNT_DAPP_ADDRESS, 'ACCESS-HUNT');

            await ifInvokeBy(GAME_DAPP_ADDRESS)
                .methods('putOnArtefact')
                .then(async ({ args }) => {
                    const [assetId] = args;
                    const [duckId] = nftsTransfers.transferExists({ toAddress: LEGACY_FARMING_DAPP_ADDRESS })
                        ? nftsTransfers.toAddress(LEGACY_FARMING_DAPP_ADDRESS)
                        : nftsTransfers.toAddress(GAME_DAPP_ADDRESS);
                    await lockNft({ intoDApp: GAME_DAPP_ADDRESS, assetId: duckId });
                    await lockNft({ intoDApp: GAME_DAPP_ADDRESS, assetId: assetId.toString() });
                });

            await ifInvokeBy(GAME_DAPP_ADDRESS)
                .methods('takeOffArtefact')
                .then(async ({ args }) => {
                    const [assetId] = nftsTransfers.getTransferredNftIds('DUCK-MANTLE-0');
                    await unlockNft({ assetId });
                    const [duckId] = args;
                    await unlockNft({
                        assetId: duckId.toString(),
                        dApps: [GAME_DAPP_ADDRESS, LEGACY_FARMING_DAPP_ADDRESS],
                    });
                });

            await duckHouseStake(DUCK_HOUSE_DAPP_ADDRESS);
            await duckHouseStake(MEGA_DUCK_HOUSE_DAPP_ADDRESS);
            await duckHouseStake(LEGACY_DUCK_HOUSE_DAPP_ADDRESS);
            await duckHouseStake(LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS);
            await duckHouseStake(XMAS_STBLE_DAPP_ADDRESS);
            await lockXmasStableDuck(XMAS_STBLE_DAPP_ADDRESS);
            await unlockHouses(XMAS_STBLE_DAPP_ADDRESS);
            await lockHousesDuck(DUCK_HOUSE_DAPP_ADDRESS);
            await unlockHouses(DUCK_HOUSE_DAPP_ADDRESS);
            await lockHousesDuck(MEGA_DUCK_HOUSE_DAPP_ADDRESS);
            await unlockHouses(MEGA_DUCK_HOUSE_DAPP_ADDRESS);
            await peteNftStake(PETE_DAPP_ADDRESS);
            await peteNftUnstake(PETE_DAPP_ADDRESS);

            if (hasInvocationOf(OPENSEA_GATEWAY_DAPP_ADDRESS).methods('sendToGateway', 'stakeAndSendToGateway')) {
                const [assetId] = nftsTransfers.transferExists({ toAddress: LEGACY_FARMING_DAPP_ADDRESS })
                    ? nftsTransfers.toAddress(LEGACY_FARMING_DAPP_ADDRESS)
                    : nftsTransfers.toAddress(SDUCK_DAPP_ADDRESS);
                await lockNft({ intoDApp: OPENSEA_GATEWAY_DAPP_ADDRESS, assetId });
            }
            if (hasInvocationOf(FARMING_DAPP_ADDRESS).methods('stakeNFT')) {
                for (const assetId of nftsTransfers.toAddress(FARMING_DAPP_ADDRESS)) {
                    console.log('TRANSACTION LOG', transaction, transaction.stateUpdates.dataEntries);
                    await lockNft({ intoDApp: FARMING_DAPP_ADDRESS, assetId });
                }
            }
            if (hasInvocationOf(VEGG_FARMING_DAPP_ADDRESS).methods('stakeNFT')) {
                for (const assetId of nftsTransfers.toAddress(VEGG_FARMING_DAPP_ADDRESS)) {
                    const basePower = transaction.stateUpdates.dataEntries.find(
                        (entry) => entry.key === `${assetId}_basePower`,
                    );
                    if (basePower) {
                        await ducksRepository.addVeggBasePower(assetId, getNumberValue(basePower));
                    }
                    await lockNft({ intoDApp: VEGG_FARMING_DAPP_ADDRESS, assetId });
                }
            }
            if (hasInvocationOf(FARMING_DAPP_ADDRESS).methods('stakeNFT')) {
                for (const assetId of nftsTransfers.toAddress(FARMING_DAPP_ADDRESS)) {
                    const basePower = transaction.stateUpdates.dataEntries.find(
                        (entry) => entry.key === `${assetId}_basePower`,
                    );
                    if (basePower) {
                        await ducksRepository.addBasePower(assetId, getNumberValue(basePower));
                    }
                    await lockNft({ intoDApp: FARMING_DAPP_ADDRESS, assetId });
                }
            }
            if (hasInvocationOf(TURTLES_FARMING_DAPP_ADDRESS).methods('stakeNFT')) {
                for (const assetId of nftsTransfers.toAddress(TURTLES_FARMING_DAPP_ADDRESS)) {
                    await lockNft({ intoDApp: TURTLES_FARMING_DAPP_ADDRESS, assetId });
                }
            }

            if (hasInvocationOf(CANINES_FARMING_DAPP_ADDRESS).methods('stakeNFT')) {
                for (const assetId of nftsTransfers.toAddress(CANINES_FARMING_DAPP_ADDRESS)) {
                    await lockNft({ intoDApp: CANINES_FARMING_DAPP_ADDRESS, assetId });
                    const basePower = transaction.stateUpdates.dataEntries.find(
                        (entry) => entry.key === `${assetId}_basePower`,
                    );
                    if (basePower) {
                        await caninesRepository.addBasePower(assetId, getNumberValue(basePower));
                    }
                }
            }
            if (hasInvocationOf(FELINES_FARMING_DAPP_ADDRESS).methods('stakeNFT')) {
                for (const assetId of nftsTransfers.toAddress(FELINES_FARMING_DAPP_ADDRESS)) {
                    await lockNft({ intoDApp: FELINES_FARMING_DAPP_ADDRESS, assetId });
                    const basePower = transaction.stateUpdates.dataEntries.find(
                        (entry) => entry.key === `${assetId}_basePower`,
                    );
                    if (basePower) {
                        await felinesRepository.addBasePower(assetId, getNumberValue(basePower));
                    }
                }
            }

            if (hasInvocationOf(PETE_DAPP_ADDRESS).methods('stakeNFTPete')) {
                for (const assetId of nftsTransfers.toAddress(PETE_DAPP_ADDRESS)) {
                    await lockNft({ intoDApp: PETE_DAPP_ADDRESS, assetId });
                }
            }

            if (hasInvocationOf(ACCOUNT_BOOSTER_DAPP_ADDRESS).methods('stakeItem')) {
                for (const assetId of nftsTransfers.toAddress(ACCOUNT_BOOSTER_DAPP_ADDRESS)) {
                    await lockNft({ intoDApp: ACCOUNT_BOOSTER_DAPP_ADDRESS, assetId });
                }
            }

            if (hasInvocationOf(WEARABLES_DAPP_ADDRESS).methods('wearItemToDuck', 'wearXItemsToDuck')) {
                for (const assetId of nftsTransfers.toAddress(WEARABLES_DAPP_ADDRESS)) {
                    await lockNft({ intoDApp: WEARABLES_DAPP_ADDRESS, assetId });
                }
            }

            if (
                hasInvocationOf(
                    DUCK_HOUSE_DAPP_ADDRESS,
                    MEGA_DUCK_HOUSE_DAPP_ADDRESS,
                    LEGACY_DUCK_HOUSE_DAPP_ADDRESS,
                    LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS,
                    XMAS_STBLE_DAPP_ADDRESS,
                ).methods('unstakeDuckHouse') ||
                hasInvocationOf(NEW_HUNT_DAPP_ADDRESS).methods('unlockDuck', 'unlockDuckOther') ||
                hasInvocationOf(AUCTION_DAPP_ADDRESS).methods('acceptBid', 'instantBuy', 'cancelAuction') ||
                hasInvocationOf(OPENSEA_GATEWAY_DAPP_ADDRESS).methods('sendFromGateway', 'unstakeAndSendFromGateway') ||
                hasInvocationOf(LEGACY_FARMING_DAPP_ADDRESS).methods(
                    'unstakeJackpot',
                    'unstakeNFT',
                    'unstakeJackpotWithoutClaimEgg',
                    'unstakeNFTWithoutClaim',
                ) ||
                hasInvocationOf(FARMING_DAPP_ADDRESS).methods('unstakeNFT') ||
                hasInvocationOf(TURTLES_FARMING_DAPP_ADDRESS).methods('unstakeNFT') ||
                hasInvocationOf(CANINES_FARMING_DAPP_ADDRESS).methods('unstakeNFT') ||
                hasInvocationOf(FELINES_FARMING_DAPP_ADDRESS).methods('unstakeNFT') ||
                hasInvocationOf(PETE_DAPP_ADDRESS).methods('unstakeNFTPete')
            ) {
                for (const { asset } of nftsTransfers.all()) {
                    await unlockNft({ assetId: asset });
                }
            }

            if (hasInvocationOf(ACCOUNT_BOOSTER_DAPP_ADDRESS).methods('unstakeItem')) {
                const entry = findDataEntryByMatch(REGEXP.ITEM.UNSTAKE_HEIGHT, stateUpdates.dataEntries);
                const [assetId] = nftsTransfers.fromAddress(ACCOUNT_BOOSTER_DAPP_ADDRESS);
                const untilHeight = getNumberValue(entry);

                nftsBlockchainCursor.on(untilHeight, async () => {
                    await unlockNft({ assetId, dApps: [ACCOUNT_BOOSTER_DAPP_ADDRESS] });
                });
                await unlockNft({ assetId, until: untilHeight });
            }
        } catch (e) {
            log('––––––––––––––––––––––––[ERROR IN NFT LOCKING PROCESSOR]––––––––––––––––––––––––');
            log(e);
            log('transaction: ', transaction.id);
            log('––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––');
            throw e;
        }
    }
};

export default processNftsLocks;
