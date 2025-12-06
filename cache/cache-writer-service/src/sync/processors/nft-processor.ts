import { configService } from '../../../../cache-common/ConfigService';

import { hasAssetBurn, hasNewAsset } from '../../domain/nfts';
import { checkScriptInvocation } from '../../domain/updates';
import localCache from '../../services/local-cache';
import { burnNft, createNewNft, removeNft } from '../../services/nft-services';
import type { ParsedTransaction } from '../../types';

const DUCK_REBIRTH_DAPP_ADDRESS = configService.getValue('DUCK_REBIRTH_DAPP_ADDRESS');
const TURTLE_REBIRTH_DAPP_ADDRESS = configService.getValue('TURTLE_REBIRTH_DAPP_ADDRESS');
const LOOT_BOXES_DAPP_ADDRESS = configService.getValue('LOOT_BOXES_DAPP_ADDRESS');
const CANINE_REBIRTH_DAPP_ADDRESS = configService.getValue('CANINE_REBIRTH_DAPP_ADDRESS');
const FELINE_REBIRTH_DAPP_ADDRESS = configService.getValue('FELINE_REBIRTH_DAPP_ADDRESS');
const EAGLE_REBIRTH_DAPP_ADDRESS = configService.getValue('EAGLE_REBIRTH_DAPP_ADDRESS');
const BULL_REBIRTH_DAPP_ADDRESS = configService.getValue('BULL_REBIRTH_DAPP_ADDRESS');

const processNfts = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const hasInvocationOf = checkScriptInvocation(transaction.invokeMethod);

        for (const assetStateUpdate of transaction.stateUpdates.assets) {
            if (hasNewAsset(assetStateUpdate) && localCache.isIssuingContract(transaction.invokeMethod?.dApp)) {
                await createNewNft(transaction, assetStateUpdate);
            }
            if (hasAssetBurn(assetStateUpdate)) {
                await burnNft(assetStateUpdate);
            }
        }

        if (hasInvocationOf(DUCK_REBIRTH_DAPP_ADDRESS).methods('initRebirth')) {
            for (const assetId of transaction.nftsTransfers.toAddress(DUCK_REBIRTH_DAPP_ADDRESS)) {
                await removeNft(assetId);
            }
        }
        if (hasInvocationOf(TURTLE_REBIRTH_DAPP_ADDRESS).methods('initRebirth')) {
            for (const assetId of transaction.nftsTransfers.toAddress(TURTLE_REBIRTH_DAPP_ADDRESS)) {
                await removeNft(assetId);
            }
        }
        if (hasInvocationOf(CANINE_REBIRTH_DAPP_ADDRESS).methods('initRebirth')) {
            for (const assetId of transaction.nftsTransfers.toAddress(CANINE_REBIRTH_DAPP_ADDRESS)) {
                await removeNft(assetId);
            }
        }
        if (hasInvocationOf(FELINE_REBIRTH_DAPP_ADDRESS).methods('initRebirth')) {
            for (const assetId of transaction.nftsTransfers.toAddress(FELINE_REBIRTH_DAPP_ADDRESS)) {
                await removeNft(assetId);
            }
        }
        if (hasInvocationOf(EAGLE_REBIRTH_DAPP_ADDRESS).methods('initRebirth')) {
            for (const assetId of transaction.nftsTransfers.toAddress(EAGLE_REBIRTH_DAPP_ADDRESS)) {
                await removeNft(assetId);
            }
        }
        if (hasInvocationOf(BULL_REBIRTH_DAPP_ADDRESS).methods('initRebirth')) {
            for (const assetId of transaction.nftsTransfers.toAddress(BULL_REBIRTH_DAPP_ADDRESS)) {
                await removeNft(assetId);
            }
        }
        if (hasInvocationOf(LOOT_BOXES_DAPP_ADDRESS).methods('startShakeItBaby')) {
            for (const assetId of transaction.nftsTransfers.toAddress(LOOT_BOXES_DAPP_ADDRESS)) {
                await removeNft(assetId);
            }
        }
    }
};

export default processNfts;
