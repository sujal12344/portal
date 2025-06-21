import { configService } from '../../../../cache-common/ConfigService';

import transactionsRepository from '../../repositories/transactions';
import localCache from '../../services/local-cache';
import type { ParsedTransaction } from '../../types';

const OLD_EGG_ASSET_ID = configService.getValue('OLD_EGG_ASSET_ID');
const EGG_ASSET_ID = configService.getValue('EGG_ASSET_ID');
const SPICE_ASSET_ID = configService.getValue('SPICE_ASSET_ID');
const UNIT0_ASSET_ID = configService.getValue('UNIT0_ASSET_ID');

const MAIN_ASSETS = [OLD_EGG_ASSET_ID, EGG_ASSET_ID, SPICE_ASSET_ID];

const isDesiredAsset = (assetId?: string): boolean => {
    return (
        (assetId &&
            (MAIN_ASSETS.includes(assetId) ||
                localCache.isKnownNft(assetId) ||
                assetId in localCache.collectiveFarmByShareAssetId)) ||
        assetId === UNIT0_ASSET_ID
    );
};

const isKnownAddress = (address?: string) => address in localCache.knownAddresses;

const processTransactionsDetails = async (transactions: ParsedTransaction[]): Promise<void> => {
    for (const transaction of transactions) {
        const invokedKnownDapp = isKnownAddress(transaction.invokeMethod?.dApp);
        const hasDesiredAssetUpdate = transaction.stateUpdates.assets.some(
            ({ after, before }) => isDesiredAsset(after?.assetId) || isDesiredAsset(before?.assetId),
        );
        const hasDesiredChangesInBalanceUpdate = transaction.stateUpdates.balances.some(
            ({ address, assetId }) => isKnownAddress(address) || isDesiredAsset(assetId),
        );
        const hasDataUpdateOfKnownAddress = transaction.stateUpdates.dataEntries.some(({ address }) =>
            isKnownAddress(address),
        );

        const reissueId: null | string = transaction.stateUpdates.reissues?.[0]?.assetId;

        if (
            invokedKnownDapp ||
            hasDesiredAssetUpdate ||
            hasDesiredChangesInBalanceUpdate ||
            hasDataUpdateOfKnownAddress ||
            reissueId
        ) {
            await transactionsRepository.upsertDetails(transaction);
        }
    }
};

export default processTransactionsDetails;
